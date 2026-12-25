import fs from 'node:fs';
import path from 'node:path';
import { sha256Hex } from './crypto.mjs';
import { handleMcpRequest, MCP_PROMPTS, MCP_RESOURCES, MCP_TOOLS } from './mcp.mjs';

const MAX_BODY_BYTES = 128 * 1024;
const MAX_BATCH_SIZE = 25;
const MERKLE_KINDS = new Set(['technique', 'recipe', 'playbook', 'open_problem', 'lab']);

class PayloadTooLargeError extends Error {
  constructor() {
    super(`Request body exceeds ${MAX_BODY_BYTES} byte limit`);
    this.code = 'PAYLOAD_TOO_LARGE';
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const CANONICAL_ORIGIN = 'https://index.metaventionsai.com';

function resolveRequestHost(req) {
  return String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '');
}

function isVercelAppHost(hostname) {
  return Boolean(hostname) && hostname.endsWith('.vercel.app');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildRobotsTxt(isPreviewHost) {
  if (isPreviewHost) {
    return ['User-agent: *', 'Disallow: /', ''].join('\n');
  }
  return [
    'User-agent: *',
    'Allow: /',
    'Allow: /docs/',
    'Allow: /AGENTS.md',
    'Allow: /llms.txt',
    'Allow: /sitemap.xml',
    'Allow: /api/v1/',
    '',
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    ''
  ].join('\n');
}

function buildSitemapXml(manifest) {
  const builtAt = manifest?.signed_payload?.built_at;
  const lastmod = typeof builtAt === 'string' && builtAt.length >= 10
    ? builtAt.slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const entries = [
    { loc: `${CANONICAL_ORIGIN}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${CANONICAL_ORIGIN}/docs/`, changefreq: 'weekly', priority: '0.9' },
    { loc: `${CANONICAL_ORIGIN}/AGENTS.md`, changefreq: 'weekly', priority: '0.8' },
    { loc: `${CANONICAL_ORIGIN}/llms.txt`, changefreq: 'weekly', priority: '0.8' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/manifest.json`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/graph.json`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/stats`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/sources.json`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/openapi.json`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/recipes`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/playbooks`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/open-problems`, changefreq: 'weekly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/api/v1/labs`, changefreq: 'weekly', priority: '0.7' }
  ];
  const urls = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function setSecurityHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id, If-None-Match');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

function etagMatches(ifNoneMatch, etag) {
  if (!ifNoneMatch) return false;
  return String(ifNoneMatch)
    .split(',')
    .map((v) => v.trim().replace(/^W\//, ''))
    .some((v) => v === '*' || v === etag.replace(/^W\//, ''));
}

function sendPayload(req, res, status, contentType, body, { cacheControl = null, enableEtag = false } = {}) {
  setSecurityHeaders(res);
  const method = (req?.method || 'GET').toUpperCase();
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body ?? ''), 'utf8');

  if (cacheControl) {
    res.setHeader('Cache-Control', cacheControl);
  }
  if (enableEtag && status === 200 && (method === 'GET' || method === 'HEAD')) {
    const etag = `"${sha256Hex(buf).slice(0, 16)}"`;
    res.setHeader('ETag', etag);
    if (etagMatches(req?.headers?.['if-none-match'], etag)) {
      res.statusCode = 304;
      res.end();
      return;
    }
  }

  res.statusCode = status;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', String(buf.byteLength));
  if (method === 'HEAD') {
    res.end();
    return;
  }
  res.end(buf);
}

function sendJson(req, res, status, data, opts = {}) {
  return sendPayload(req, res, status, 'application/json; charset=utf-8', `${JSON.stringify(data, null, 2)}\n`, opts);
}

function sendText(req, res, status, contentType, body, opts = {}) {
  return sendPayload(req, res, status, contentType, body, opts);
}

function decodePathParam(raw) {
  try {
    return { ok: true, value: decodeURIComponent(raw) };
  } catch {
    return { ok: false, value: null };
  }
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') {
    const serialized = JSON.stringify(req.body);
    if (Buffer.byteLength(serialized, 'utf8') > MAX_BODY_BYTES) {
      return Promise.reject(new PayloadTooLargeError());
    }
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      return Promise.reject(new PayloadTooLargeError());
    }
    if (!req.body.trim()) return Promise.resolve(null);
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch (err) {
      return Promise.reject(err);
    }
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        reject(new PayloadTooLargeError());
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (settled) return;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve(null);
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    });
  });
}

function buildDocsHtml(version) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>harness-index API Reference (OpenAPI 3.1)</title>
  <meta name="description" content="Interactive OpenAPI 3.1 reference for harness-index, the zero-dependency Ed25519-signed Model-7 agent harness and provenance index by Metaventions AI." />
  <link rel="canonical" href="${CANONICAL_ORIGIN}/docs/" />
  <meta name="theme-color" content="#050508" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230B0C14' stroke='%23A855F7' stroke-width='2'/%3E%3Ccircle cx='16' cy='16' r='5.5' fill='%2338BDF8'/%3E%3C/svg%3E" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #050508;
      --panel: rgba(16, 17, 27, 0.86);
      --border: rgba(255, 255, 255, 0.09);
      --border-strong: rgba(168, 85, 247, 0.32);
      --text: #F3F4F6;
      --muted: #9CA3AF;
      --accent: #A855F7;
      --accent-soft: #C084FC;
      --cyan: #38BDF8;
      --emerald: #10B981;
      --specular: linear-gradient(90deg, transparent 4%, rgba(168, 85, 247, 0.58) 36%, rgba(56, 189, 248, 0.52) 68%, transparent 96%);
      --scalar-background-1: #050508;
      --scalar-background-2: #0C0D16;
      --scalar-background-3: #131524;
      --scalar-background-accent: rgba(168, 85, 247, 0.16);
      --scalar-color-1: #F3F4F6;
      --scalar-color-2: #C8CDD8;
      --scalar-color-3: #9CA3AF;
      --scalar-color-accent: #C084FC;
      --scalar-border-color: rgba(255, 255, 255, 0.09);
      --scalar-font: "Inter", ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --scalar-font-code: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .dark-mode, .scalar-app {
      --scalar-background-1: #050508 !important;
      --scalar-background-2: #0B0C14 !important;
      --scalar-background-3: #10111B !important;
      --scalar-background-accent: rgba(168, 85, 247, 0.16) !important;
      --scalar-color-1: #F3F4F6 !important;
      --scalar-color-2: #C8CDD8 !important;
      --scalar-color-3: #9CA3AF !important;
      --scalar-color-accent: #C084FC !important;
      --scalar-border-color: rgba(255, 255, 255, 0.09) !important;
      --scalar-sidebar-background-1: #070810 !important;
      --scalar-sidebar-item-hover-background: rgba(168, 85, 247, 0.12) !important;
      --scalar-sidebar-item-active-background: rgba(168, 85, 247, 0.2) !important;
      --scalar-sidebar-color-active: #38BDF8 !important;
      --scalar-sidebar-border-color: rgba(255, 255, 255, 0.09) !important;
      --scalar-font: "Inter", ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
      --scalar-font-code: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      max-width: 100%;
      overflow-x: hidden;
      background: var(--bg);
      color: var(--text);
      font-family: var(--scalar-font);
      -webkit-font-smoothing: antialiased;
    }
    .hi-eco-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(5, 5, 8, 0.86);
      backdrop-filter: blur(18px) saturate(145%);
      -webkit-backdrop-filter: blur(18px) saturate(145%);
      border-bottom: 1px solid var(--border);
    }
    .hi-eco-header::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      height: 1px;
      background: var(--specular);
      opacity: 0.72;
      pointer-events: none;
    }
    .hi-eco-inner {
      max-width: 1380px;
      margin: 0 auto;
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .hi-eco-brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      color: var(--text);
      text-decoration: none;
      font-family: var(--scalar-font-code);
      font-size: 13px;
      font-weight: 600;
    }
    .hi-eco-crest {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      border: 1px solid var(--border-strong);
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.28), rgba(56, 189, 248, 0.18));
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .hi-eco-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--cyan);
      box-shadow: 0 0 10px var(--cyan);
    }
    .hi-eco-prop { color: var(--accent-soft); }
    .hi-eco-nav {
      display: flex;
      align-items: center;
      gap: 4px 6px;
      flex-wrap: wrap;
      max-width: 100%;
    }
    .hi-eco-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid transparent;
      color: var(--muted);
      font-size: 12.5px;
      font-weight: 500;
      text-decoration: none;
      white-space: nowrap;
      transition: color 0.15s ease, background 0.15s ease, border-color 0.15s ease;
    }
    .hi-eco-link:hover {
      color: var(--text);
      background: rgba(255, 255, 255, 0.05);
    }
    .hi-eco-link.active {
      color: var(--text);
      border-color: var(--border-strong);
      background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(56, 189, 248, 0.1));
    }
    .hi-docs-hero {
      border-bottom: 1px solid var(--border);
      background:
        radial-gradient(640px 260px at 12% 0%, rgba(168, 85, 247, 0.15), transparent 70%),
        radial-gradient(520px 240px at 88% 10%, rgba(56, 189, 248, 0.1), transparent 68%);
    }
    .hi-docs-hero-inner {
      max-width: 1380px;
      margin: 0 auto;
      padding: 20px 20px 18px;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .hi-docs-kicker {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 8px;
      font-family: var(--scalar-font-code);
      font-size: 10.5px;
      letter-spacing: 0.06em;
    }
    .hi-docs-pill {
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: rgba(168, 85, 247, 0.12);
      color: var(--accent-soft);
      font-weight: 600;
    }
    .hi-docs-pill-cyan {
      border-color: rgba(56, 189, 248, 0.34);
      background: rgba(56, 189, 248, 0.08);
      color: var(--cyan);
      font-variant-numeric: tabular-nums;
    }
    .hi-docs-title {
      margin: 0 0 6px;
      font-family: "Instrument Serif", Georgia, serif;
      font-size: clamp(1.75rem, 3vw, 2.45rem);
      font-weight: 400;
      line-height: 1.08;
      letter-spacing: -0.015em;
    }
    .hi-docs-sub {
      margin: 0;
      color: var(--muted);
      font-size: 13.5px;
      max-width: 68ch;
    }
    .hi-docs-links {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-family: var(--scalar-font-code);
      font-size: 11.5px;
    }
    .hi-docs-btn {
      display: inline-flex;
      align-items: center;
      padding: 7px 12px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--panel);
      color: var(--cyan);
      text-decoration: none;
      white-space: nowrap;
      transition: border-color 0.15s ease, color 0.15s ease;
    }
    .hi-docs-btn:hover {
      border-color: var(--border-strong);
      color: var(--text);
    }
    .hi-docs-btn-primary {
      background: linear-gradient(135deg, #A855F7 0%, #7E22CE 100%);
      border-color: rgba(192, 132, 252, 0.5);
      color: #FFFFFF;
      font-weight: 600;
    }
    .hi-docs-btn-primary:hover {
      color: #FFFFFF;
      filter: brightness(1.08);
    }
    a:focus-visible, button:focus-visible {
      outline: 2px solid var(--cyan);
      outline-offset: 2px;
    }
    @media (max-width: 640px) {
      .hi-eco-inner, .hi-docs-hero-inner {
        padding: 10px 14px;
      }
      .hi-eco-link {
        font-size: 11.5px;
        padding: 4px 8px;
      }
    }
  </style>
</head>
<body>
  <header class="hi-eco-header" role="banner">
    <div class="hi-eco-inner">
      <a class="hi-eco-brand" href="/">
        <span class="hi-eco-crest" aria-hidden="true"><span class="hi-eco-dot"></span></span>
        <span>Metaventions</span>
        <span style="color:#9CA3AF;opacity:.55">/</span>
        <span class="hi-eco-prop">Index Docs</span>
      </a>
      <nav class="hi-eco-nav" aria-label="Metaventions AI properties">
        <a class="hi-eco-link" href="https://www.metaventionsai.com/" target="_blank" rel="noopener noreferrer">Metaventions AI</a>
        <a class="hi-eco-link" href="https://horizon.metaventionsai.com/" target="_blank" rel="noopener noreferrer">The Convergence Horizon</a>
        <a class="hi-eco-link" href="https://hq.metaventionsai.com/" target="_blank" rel="noopener noreferrer">Control Plane</a>
        <a class="hi-eco-link active" href="/" aria-current="page">Harness Index</a>
      </nav>
    </div>
  </header>
  <section class="hi-docs-hero" aria-label="API documentation overview">
    <div class="hi-docs-hero-inner">
      <div>
        <div class="hi-docs-kicker">
          <span class="hi-docs-pill">OPENAPI 3.1 REFERENCE</span>
          <span class="hi-docs-pill hi-docs-pill-cyan">REV ${version}</span>
          <span class="hi-docs-pill hi-docs-pill-cyan">ED25519 + RFC 6962 MERKLE</span>
        </div>
        <h1 class="hi-docs-title">harness-index REST &amp; Remote MCP Specification</h1>
        <p class="hi-docs-sub">Read-only REST v1 endpoints, SQLite FTS5 search, typed lite-graph stack solver, Merkle inclusion proofs, and Streamable HTTP JSON-RPC 2.0 MCP.</p>
      </div>
      <div class="hi-docs-links">
        <a class="hi-docs-btn hi-docs-btn-primary" href="/">Open Workbench</a>
        <a class="hi-docs-btn" href="/api/v1/openapi.json">openapi.json</a>
        <a class="hi-docs-btn" href="/api/v1/manifest.json">manifest.json</a>
        <a class="hi-docs-btn" href="/AGENTS.md">AGENTS.md</a>
        <a class="hi-docs-btn" href="/llms.txt">llms.txt</a>
        <a class="hi-docs-btn" href="/mcp">MCP</a>
      </div>
    </div>
  </section>
  <script id="api-reference" data-url="/api/v1/openapi.json" data-configuration='{"theme":"none","darkMode":true,"forceDarkModeState":"dark","hideDarkModeToggle":true}'></script>
  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
</body>
</html>
`;
}

function serveStaticFile(req, res, staticDir, relPath) {
  if (!staticDir) return false;
  const safeRel = relPath === '/' ? 'index.html' : relPath.replace(/^\/+/, '');
  const resolved = path.resolve(staticDir, safeRel);
  const base = path.resolve(staticDir);
  if (!resolved.startsWith(base + path.sep) && resolved !== base) {
    return false;
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return false;
  }
  const ext = path.extname(resolved).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  sendPayload(req, res, 200, mime, fs.readFileSync(resolved), {
    cacheControl: ext === '.html' ? 'public, max-age=60' : 'public, max-age=300',
    enableEtag: true
  });
  return true;
}

export function createRequestHandler(store, { distApiDir = null, staticDir = null } = {}) {
  const sendArtifactVerbatim = (req, res, filename, contentType, fallbackFn) => {
    const opts = { cacheControl: 'public, max-age=300, stale-while-revalidate=600', enableEtag: true };
    if (distApiDir) {
      const candidate = path.join(distApiDir, filename);
      if (fs.existsSync(candidate)) {
        return sendText(req, res, 200, contentType, fs.readFileSync(candidate, 'utf8'), opts);
      }
    }
    const fallback = fallbackFn();
    const text = typeof fallback === 'string' ? fallback : `${JSON.stringify(fallback, null, 2)}\n`;
    return sendText(req, res, 200, contentType, text, opts);
  };

  return async function handleRequest(req, res) {
    const method = (req.method || 'GET').toUpperCase();
    const rawUrl = req.url || '/';
    const url = new URL(rawUrl, 'http://127.0.0.1');
    const pathname = url.searchParams.get('__path') || url.pathname;
    const reqHost = resolveRequestHost(req);
    const previewHost = isVercelAppHost(reqHost);

    if (previewHost) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    if (method === 'OPTIONS') {
      setSecurityHeaders(res);
      res.statusCode = 204;
      res.end();
      return;
    }

    // Remote Streamable HTTP MCP endpoint
    if (pathname === '/mcp') {
      if (method === 'GET' || method === 'HEAD') {
        const manifest = store.getManifest();
        return sendJson(
          req,
          res,
          200,
          {
            name: 'harness-index-mcp',
            transport: 'streamable-http',
            protocol: 'JSON-RPC 2.0',
            version: manifest?.signed_payload?.version || '0.4.0',
            tools_count: MCP_TOOLS.length,
            resources_count: MCP_RESOURCES.length,
            prompts_count: MCP_PROMPTS.length,
            max_body_bytes: MAX_BODY_BYTES,
            max_batch_size: MAX_BATCH_SIZE,
            usage: 'POST JSON-RPC 2.0 payloads (initialize, tools/list, tools/call, resources/list, resources/read, prompts/list, prompts/get) to /mcp'
          },
          { cacheControl: 'public, max-age=60', enableEtag: true }
        );
      }
      if (method !== 'POST') {
        return sendJson(req, res, 405, { error: 'Method not allowed; use POST for MCP JSON-RPC 2.0' });
      }
      let payload;
      try {
        payload = await readBody(req);
      } catch (err) {
        if (err instanceof PayloadTooLargeError || err?.code === 'PAYLOAD_TOO_LARGE') {
          return sendJson(
            req,
            res,
            413,
            {
              jsonrpc: '2.0',
              id: null,
              error: { code: -32000, message: `Payload too large (max ${MAX_BODY_BYTES} bytes)` }
            },
            { cacheControl: 'no-store' }
          );
        }
        return sendJson(
          req,
          res,
          400,
          {
            jsonrpc: '2.0',
            id: null,
            error: { code: -32700, message: 'Parse error' }
          },
          { cacheControl: 'no-store' }
        );
      }
      if (!payload) {
        return sendJson(
          req,
          res,
          400,
          {
            jsonrpc: '2.0',
            id: null,
            error: { code: -32600, message: 'Empty request body' }
          },
          { cacheControl: 'no-store' }
        );
      }
      if (Array.isArray(payload)) {
        if (payload.length === 0) {
          return sendJson(
            req,
            res,
            400,
            {
              jsonrpc: '2.0',
              id: null,
              error: { code: -32600, message: 'Empty JSON-RPC batch' }
            },
            { cacheControl: 'no-store' }
          );
        }
        if (payload.length > MAX_BATCH_SIZE) {
          return sendJson(
            req,
            res,
            400,
            {
              jsonrpc: '2.0',
              id: null,
              error: { code: -32600, message: `Batch size ${payload.length} exceeds limit of ${MAX_BATCH_SIZE}` }
            },
            { cacheControl: 'no-store' }
          );
        }
        const responses = payload.map((m) => handleMcpRequest(store, m)).filter(Boolean);
        if (responses.length === 0) {
          setSecurityHeaders(res);
          res.statusCode = 202;
          res.end();
          return;
        }
        return sendJson(req, res, 200, responses, { cacheControl: 'no-store' });
      }
      const response = handleMcpRequest(store, payload);
      if (!response) {
        setSecurityHeaders(res);
        res.statusCode = 202;
        res.end();
        return;
      }
      return sendJson(req, res, 200, response, { cacheControl: 'no-store' });
    }

    if (method !== 'GET' && method !== 'HEAD') {
      return sendJson(req, res, 405, { error: 'Method not allowed' });
    }

    const cacheable = { cacheControl: 'public, max-age=300, stale-while-revalidate=600', enableEtag: true };

    // Machine-readable docs & crawler endpoints
    if (pathname === '/robots.txt') {
      return sendText(req, res, 200, 'text/plain; charset=utf-8', buildRobotsTxt(previewHost), {
        cacheControl: 'public, max-age=3600',
        enableEtag: true
      });
    }
    if (pathname === '/sitemap.xml') {
      return sendText(req, res, 200, 'application/xml; charset=utf-8', buildSitemapXml(store.getManifest()), {
        cacheControl: 'public, max-age=3600',
        enableEtag: true
      });
    }
    if (pathname === '/AGENTS.md') {
      return sendText(req, res, 200, 'text/markdown; charset=utf-8', store.getAgentsMd(), cacheable);
    }
    if (pathname === '/llms.txt') {
      return sendText(req, res, 200, 'text/plain; charset=utf-8', store.getLlmsTxt(), cacheable);
    }
    if (pathname === '/docs' || pathname === '/docs/') {
      const ver = store.getManifest()?.signed_payload?.version || '0.4.0';
      return sendText(req, res, 200, 'text/html; charset=utf-8', buildDocsHtml(ver), {
        cacheControl: 'public, max-age=300',
        enableEtag: true
      });
    }

    // Health & Telemetry
    if (pathname === '/api/v1/health') {
      const manifest = store.getManifest();
      const seal = store.verifySeal();
      return sendJson(
        req,
        res,
        200,
        {
          status: seal.valid ? 'ok' : 'degraded',
          name: 'harness-index',
          version: manifest?.signed_payload?.version || '0.4.0',
          store_kind: store.kind || 'unknown',
          seal_valid: seal.valid,
          key_id: seal.key_id,
          merkle_root: seal.merkle_root,
          counts: manifest?.signed_payload?.counts || {},
          mcp: {
            tools: MCP_TOOLS.length,
            resources: MCP_RESOURCES.length,
            prompts: MCP_PROMPTS.length
          },
          timestamp: new Date().toISOString()
        },
        { cacheControl: 'no-store' }
      );
    }

    // REST API v1 artifacts
    if (pathname === '/api/v1/manifest.json') {
      return sendArtifactVerbatim(req, res, 'manifest.json', 'application/json; charset=utf-8', () => store.getManifest());
    }
    if (pathname === '/api/v1/index.jsonl') {
      return sendArtifactVerbatim(req, res, 'index.jsonl', 'application/x-ndjson; charset=utf-8', () => store.getIndexJsonl());
    }
    if (pathname === '/api/v1/graph.json') {
      return sendArtifactVerbatim(req, res, 'graph.json', 'application/json; charset=utf-8', () => store.getGraph());
    }
    if (pathname === '/api/v1/sources.json') {
      return sendArtifactVerbatim(req, res, 'sources.json', 'application/json; charset=utf-8', () => store.getSources());
    }
    if (pathname === '/api/v1/openapi.json') {
      return sendArtifactVerbatim(req, res, 'openapi.json', 'application/json; charset=utf-8', () => store.getOpenApi());
    }
    if (pathname === '/api/v1/taxonomy') {
      return sendJson(req, res, 200, store.getTaxonomy(), cacheable);
    }
    if (pathname === '/api/v1/stats') {
      return sendJson(req, res, 200, store.getCorpusStats(), cacheable);
    }
    if (pathname === '/api/v1/verify-seal') {
      return sendJson(req, res, 200, store.verifySeal(), { cacheControl: 'no-store' });
    }

    const merkleMatch = pathname.match(/^\/api\/v1\/merkle-proof\/([^/]+)\/([^/]+)$/);
    if (merkleMatch) {
      const kDec = decodePathParam(merkleMatch[1]);
      const idDec = decodePathParam(merkleMatch[2]);
      if (!kDec.ok || !idDec.ok) {
        return sendJson(req, res, 400, { error: 'Malformed URL encoding in path parameter' });
      }
      if (!MERKLE_KINDS.has(kDec.value)) {
        return sendJson(req, res, 400, {
          error: `Invalid kind "${kDec.value}". Expected one of: ${[...MERKLE_KINDS].join(', ')}`
        });
      }
      const proof = store.getMerkleProof(kDec.value, idDec.value);
      return proof
        ? sendJson(req, res, 200, proof, cacheable)
        : sendJson(req, res, 404, { error: `Merkle entry not found: ${kDec.value}:${idDec.value}` });
    }

    // Dynamic query endpoints
    if (pathname === '/api/v1/search') {
      const hasProofParam = url.searchParams.get('has_proof');
      const filters = {
        q: url.searchParams.get('q') || '',
        pillar: url.searchParams.get('pillar') || '',
        category: url.searchParams.get('category') || '',
        horizon_regime: url.searchParams.get('horizon_regime') || '',
        evidence_tier: url.searchParams.get('evidence_tier') || '',
        verdict: url.searchParams.get('verdict') || '',
        symptom: url.searchParams.get('symptom') || '',
        tag: url.searchParams.get('tag') || '',
        sort: url.searchParams.get('sort') || 'id',
        offset: url.searchParams.get('offset') ? Number(url.searchParams.get('offset')) : 0,
        limit: url.searchParams.get('limit') ? Number(url.searchParams.get('limit')) : 50
      };
      if (hasProofParam === 'true' || hasProofParam === '1') filters.has_proof = true;
      if (hasProofParam === 'false' || hasProofParam === '0') filters.has_proof = false;
      return sendJson(req, res, 200, store.searchTechniques(filters), cacheable);
    }

    const techMatch = pathname.match(/^\/api\/v1\/techniques\/([^/]+)$/);
    if (techMatch) {
      const dec = decodePathParam(techMatch[1]);
      if (!dec.ok) return sendJson(req, res, 400, { error: 'Malformed URL encoding in technique id' });
      const t = store.getTechnique(dec.value);
      return t ? sendJson(req, res, 200, t, cacheable) : sendJson(req, res, 404, { error: `Technique not found: ${dec.value}` });
    }

    if (pathname === '/api/v1/check-stack') {
      const idsRaw = url.searchParams.get('ids') || '';
      const ids = idsRaw.split(',').map((s) => s.trim()).filter(Boolean);
      if (ids.length === 0) return sendJson(req, res, 400, { error: 'Missing required query parameter: ids' });
      return sendJson(req, res, 200, store.checkStack(ids), cacheable);
    }

    if (pathname === '/api/v1/recommend-stack') {
      const symptomsRaw = url.searchParams.get('symptoms') || '';
      const optimizesRaw = url.searchParams.get('optimizes') || '';
      const proofParam = url.searchParams.get('proof_only');
      const maxParam = url.searchParams.get('max_techniques');
      const options = {
        symptoms: symptomsRaw.split(',').map((s) => s.trim()).filter(Boolean),
        optimizes: optimizesRaw.split(',').map((s) => s.trim()).filter(Boolean),
        pillar: (url.searchParams.get('pillar') || '').trim(),
        horizon_regime: (url.searchParams.get('horizon_regime') || '').trim(),
        proof_only: proofParam === 'true' || proofParam === '1',
        max_techniques: maxParam ? Number(maxParam) : 6
      };
      return sendJson(req, res, 200, store.recommendStack(options), cacheable);
    }

    if (pathname === '/api/v1/diagnose') {
      const symptom = (url.searchParams.get('symptom') || '').trim();
      if (!symptom) return sendJson(req, res, 400, { error: 'Missing required query parameter: symptom' });
      return sendJson(req, res, 200, store.diagnoseSymptom(symptom), cacheable);
    }

    const lineageMatch = pathname.match(/^\/api\/v1\/lineage\/([^/]+)$/);
    if (lineageMatch) {
      const dec = decodePathParam(lineageMatch[1]);
      if (!dec.ok) return sendJson(req, res, 400, { error: 'Malformed URL encoding in technique id' });
      const lineage = store.traceLineage(dec.value);
      return lineage ? sendJson(req, res, 200, lineage, cacheable) : sendJson(req, res, 404, { error: `Technique not found: ${dec.value}` });
    }

    if (pathname === '/api/v1/recipes') {
      const list = store.listRecipes();
      return sendJson(req, res, 200, { count: list.length, recipes: list }, cacheable);
    }

    const recipeMatch = pathname.match(/^\/api\/v1\/recipes\/([^/]+)$/);
    if (recipeMatch) {
      const dec = decodePathParam(recipeMatch[1]);
      if (!dec.ok) return sendJson(req, res, 400, { error: 'Malformed URL encoding in recipe id' });
      const r = store.getRecipe(dec.value);
      return r ? sendJson(req, res, 200, r, cacheable) : sendJson(req, res, 404, { error: `Recipe not found: ${dec.value}` });
    }

    if (pathname === '/api/v1/diff-recipes') {
      const a = (url.searchParams.get('a') || '').trim();
      const b = (url.searchParams.get('b') || '').trim();
      if (!a || !b) return sendJson(req, res, 400, { error: 'Missing required query parameters: a and b' });
      const diff = store.diffRecipes(a, b);
      return diff ? sendJson(req, res, 200, diff, cacheable) : sendJson(req, res, 404, { error: `Recipe not found: ${a} or ${b}` });
    }

    if (pathname === '/api/v1/playbooks') {
      const list = store.listPlaybooks();
      return sendJson(req, res, 200, { count: list.length, playbooks: list }, cacheable);
    }

    if (pathname === '/api/v1/open-problems') {
      const list = store.listOpenProblems();
      return sendJson(req, res, 200, { count: list.length, open_problems: list }, cacheable);
    }

    if (pathname === '/api/v1/labs') {
      const list = store.listLabs();
      return sendJson(req, res, 200, { count: list.length, labs: list }, cacheable);
    }

    const labMatch = pathname.match(/^\/api\/v1\/labs\/([^/]+)$/);
    if (labMatch) {
      const dec = decodePathParam(labMatch[1]);
      if (!dec.ok) return sendJson(req, res, 400, { error: 'Malformed URL encoding in lab id' });
      const l = store.getLab(dec.value);
      return l ? sendJson(req, res, 200, l, cacheable) : sendJson(req, res, 404, { error: `Lab not found: ${dec.value}` });
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(req, res, 404, { error: `Unknown API route: ${pathname}` });
    }

    if (serveStaticFile(req, res, staticDir, pathname)) {
      return;
    }

    // SPA fallback to workbench index.html for client navigation paths
    if (!pathname.includes('.') && serveStaticFile(req, res, staticDir, '/index.html')) {
      return;
    }

    return sendJson(req, res, 404, { error: `Not found: ${pathname}` });
  };
}
