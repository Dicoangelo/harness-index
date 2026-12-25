import fs from 'node:fs';
import path from 'node:path';
import { handleMcpRequest, MCP_RESOURCES, MCP_TOOLS } from './mcp.mjs';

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

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id');
  res.setHeader('X-Content-Type-Options', 'nosniff');
}

function sendJson(res, status, data) {
  setCors(res);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(`${JSON.stringify(data, null, 2)}\n`);
}

function sendText(res, status, contentType, body) {
  setCors(res);
  res.statusCode = status;
  res.setHeader('Content-Type', contentType);
  res.end(body);
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === 'string') {
    return Promise.resolve(req.body ? JSON.parse(req.body) : null);
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve(null);
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function buildDocsHtml(version) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>harness-index API Reference (OpenAPI 3.1)</title>
  <meta name="description" content="Interactive OpenAPI 3.1 reference for harness-index, the zero-dependency Ed25519-signed Model-7 agent harness and provenance index by Metaventions AI." />
  <link rel="canonical" href="${CANONICAL_ORIGIN}/docs/" />
  <style>
    body { margin: 0; background: #05070D; color: #E8ECF4; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .hi-docs-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      padding: 10px 18px; background: #0B0F1A; border-bottom: 1px solid #261C42; font-size: 12px;
    }
    .hi-docs-bar a { color: #22D3EE; text-decoration: none; margin-left: 12px; }
    .hi-docs-bar a:hover { text-decoration: underline; }
    .hi-docs-brand { color: #E8ECF4; font-weight: 700; letter-spacing: 0.04em; }
    .hi-docs-badge { color: #A78BFA; margin-left: 8px; }
  </style>
</head>
<body>
  <div class="hi-docs-bar">
    <div>
      <span class="hi-docs-brand">HARNESS-INDEX</span>
      <span class="hi-docs-badge">REV ${version} | OPENAPI 3.1</span>
    </div>
    <nav>
      <a href="/">Workbench</a>
      <a href="/api/v1/openapi.json">openapi.json</a>
      <a href="/api/v1/manifest.json">manifest.json</a>
      <a href="/AGENTS.md">AGENTS.md</a>
      <a href="/mcp">MCP</a>
      <a href="https://horizon.metaventionsai.com/" target="_blank" rel="noopener noreferrer">Convergence Horizon</a>
      <a href="https://www.metaventionsai.com/" target="_blank" rel="noopener noreferrer">Metaventions AI</a>
    </nav>
  </div>
  <script id="api-reference" data-url="/api/v1/openapi.json"></script>
  <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
</body>
</html>
`;
}

function serveStaticFile(res, staticDir, relPath) {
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
  setCors(res);
  res.statusCode = 200;
  res.setHeader('Content-Type', mime);
  res.end(fs.readFileSync(resolved));
  return true;
}

export function createRequestHandler(store, { distApiDir = null, staticDir = null } = {}) {
  const sendArtifactVerbatim = (res, filename, contentType, fallbackFn) => {
    if (distApiDir) {
      const candidate = path.join(distApiDir, filename);
      if (fs.existsSync(candidate)) {
        return sendText(res, 200, contentType, fs.readFileSync(candidate, 'utf8'));
      }
    }
    const fallback = fallbackFn();
    const text = typeof fallback === 'string' ? fallback : `${JSON.stringify(fallback, null, 2)}\n`;
    return sendText(res, 200, contentType, text);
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
      setCors(res);
      res.statusCode = 204;
      res.end();
      return;
    }

    // Remote Streamable HTTP MCP endpoint
    if (pathname === '/mcp') {
      if (method === 'GET') {
        const manifest = store.getManifest();
        return sendJson(res, 200, {
          name: 'harness-index-mcp',
          transport: 'streamable-http',
          protocol: 'JSON-RPC 2.0',
          version: manifest?.signed_payload?.version || '0.3.0',
          tools_count: MCP_TOOLS.length,
          resources_count: MCP_RESOURCES.length,
          usage: 'POST JSON-RPC 2.0 payloads (initialize, tools/list, tools/call, resources/list, resources/read) to /mcp'
        });
      }
      if (method !== 'POST') {
        return sendJson(res, 405, { error: 'Method not allowed; use POST for MCP JSON-RPC 2.0' });
      }
      let payload;
      try {
        payload = await readBody(req);
      } catch {
        return sendJson(res, 400, {
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: 'Parse error' }
        });
      }
      if (!payload) {
        return sendJson(res, 400, {
          jsonrpc: '2.0',
          id: null,
          error: { code: -32600, message: 'Empty request body' }
        });
      }
      if (Array.isArray(payload)) {
        const responses = payload.map((m) => handleMcpRequest(store, m)).filter(Boolean);
        if (responses.length === 0) {
          setCors(res);
          res.statusCode = 202;
          res.end();
          return;
        }
        return sendJson(res, 200, responses);
      }
      const response = handleMcpRequest(store, payload);
      if (!response) {
        setCors(res);
        res.statusCode = 202;
        res.end();
        return;
      }
      return sendJson(res, 200, response);
    }

    if (method !== 'GET' && method !== 'HEAD') {
      return sendJson(res, 405, { error: 'Method not allowed' });
    }

    // Machine-readable docs & crawler endpoints
    if (pathname === '/robots.txt') {
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return sendText(res, 200, 'text/plain; charset=utf-8', buildRobotsTxt(previewHost));
    }
    if (pathname === '/sitemap.xml') {
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return sendText(res, 200, 'application/xml; charset=utf-8', buildSitemapXml(store.getManifest()));
    }
    if (pathname === '/AGENTS.md') {
      return sendText(res, 200, 'text/markdown; charset=utf-8', store.getAgentsMd());
    }
    if (pathname === '/llms.txt') {
      return sendText(res, 200, 'text/plain; charset=utf-8', store.getLlmsTxt());
    }
    if (pathname === '/docs' || pathname === '/docs/') {
      const ver = store.getManifest()?.signed_payload?.version || '0.3.0';
      return sendText(res, 200, 'text/html; charset=utf-8', buildDocsHtml(ver));
    }

    // REST API v1 artifacts
    if (pathname === '/api/v1/manifest.json') {
      return sendArtifactVerbatim(res, 'manifest.json', 'application/json; charset=utf-8', () => store.getManifest());
    }
    if (pathname === '/api/v1/index.jsonl') {
      return sendArtifactVerbatim(res, 'index.jsonl', 'application/x-ndjson; charset=utf-8', () => store.getIndexJsonl());
    }
    if (pathname === '/api/v1/graph.json') {
      return sendArtifactVerbatim(res, 'graph.json', 'application/json; charset=utf-8', () => store.getGraph());
    }
    if (pathname === '/api/v1/sources.json') {
      return sendArtifactVerbatim(res, 'sources.json', 'application/json; charset=utf-8', () => store.getSources());
    }
    if (pathname === '/api/v1/openapi.json') {
      return sendArtifactVerbatim(res, 'openapi.json', 'application/json; charset=utf-8', () => store.getOpenApi());
    }
    if (pathname === '/api/v1/taxonomy') {
      return sendJson(res, 200, store.getTaxonomy());
    }
    if (pathname === '/api/v1/verify-seal') {
      return sendJson(res, 200, store.verifySeal());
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
        limit: url.searchParams.get('limit') ? Number(url.searchParams.get('limit')) : 50
      };
      if (hasProofParam === 'true' || hasProofParam === '1') filters.has_proof = true;
      if (hasProofParam === 'false' || hasProofParam === '0') filters.has_proof = false;
      return sendJson(res, 200, store.searchTechniques(filters));
    }

    const techMatch = pathname.match(/^\/api\/v1\/techniques\/([^/]+)$/);
    if (techMatch) {
      const id = decodeURIComponent(techMatch[1]);
      const t = store.getTechnique(id);
      return t ? sendJson(res, 200, t) : sendJson(res, 404, { error: `Technique not found: ${id}` });
    }

    if (pathname === '/api/v1/check-stack') {
      const idsRaw = url.searchParams.get('ids') || '';
      const ids = idsRaw.split(',').map((s) => s.trim()).filter(Boolean);
      if (ids.length === 0) return sendJson(res, 400, { error: 'Missing required query parameter: ids' });
      return sendJson(res, 200, store.checkStack(ids));
    }

    if (pathname === '/api/v1/diagnose') {
      const symptom = (url.searchParams.get('symptom') || '').trim();
      if (!symptom) return sendJson(res, 400, { error: 'Missing required query parameter: symptom' });
      return sendJson(res, 200, store.diagnoseSymptom(symptom));
    }

    const lineageMatch = pathname.match(/^\/api\/v1\/lineage\/([^/]+)$/);
    if (lineageMatch) {
      const id = decodeURIComponent(lineageMatch[1]);
      const lineage = store.traceLineage(id);
      return lineage ? sendJson(res, 200, lineage) : sendJson(res, 404, { error: `Technique not found: ${id}` });
    }

    if (pathname === '/api/v1/recipes') {
      const list = store.listRecipes();
      return sendJson(res, 200, { count: list.length, recipes: list });
    }

    const recipeMatch = pathname.match(/^\/api\/v1\/recipes\/([^/]+)$/);
    if (recipeMatch) {
      const id = decodeURIComponent(recipeMatch[1]);
      const r = store.getRecipe(id);
      return r ? sendJson(res, 200, r) : sendJson(res, 404, { error: `Recipe not found: ${id}` });
    }

    if (pathname === '/api/v1/diff-recipes') {
      const a = (url.searchParams.get('a') || '').trim();
      const b = (url.searchParams.get('b') || '').trim();
      if (!a || !b) return sendJson(res, 400, { error: 'Missing required query parameters: a and b' });
      const diff = store.diffRecipes(a, b);
      return diff ? sendJson(res, 200, diff) : sendJson(res, 404, { error: `Recipe not found: ${a} or ${b}` });
    }

    if (pathname === '/api/v1/playbooks') {
      const list = store.listPlaybooks();
      return sendJson(res, 200, { count: list.length, playbooks: list });
    }

    if (pathname === '/api/v1/open-problems') {
      const list = store.listOpenProblems();
      return sendJson(res, 200, { count: list.length, open_problems: list });
    }

    if (pathname === '/api/v1/labs') {
      const list = store.listLabs();
      return sendJson(res, 200, { count: list.length, labs: list });
    }

    const labMatch = pathname.match(/^\/api\/v1\/labs\/([^/]+)$/);
    if (labMatch) {
      const id = decodeURIComponent(labMatch[1]);
      const l = store.getLab(id);
      return l ? sendJson(res, 200, l) : sendJson(res, 404, { error: `Lab not found: ${id}` });
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: `Unknown API route: ${pathname}` });
    }

    if (serveStaticFile(res, staticDir, pathname)) {
      return;
    }

    // SPA fallback to workbench index.html for client navigation paths
    if (!pathname.includes('.') && serveStaticFile(res, staticDir, '/index.html')) {
      return;
    }

    return sendJson(res, 404, { error: `Not found: ${pathname}` });
  };
}
