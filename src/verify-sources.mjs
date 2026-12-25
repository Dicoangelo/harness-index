#!/usr/bin/env node
/**
 * Live citation verifier for dist/api/v1/sources.json.
 * - Queries https://export.arxiv.org/api/query in batches for every arXiv ID.
 * - Issues HEAD (with GET fallback) for every non-arXiv URL (accepting HTTP 200/301/302).
 * - Writes a machine-readable receipt to verify-sources-receipt.json (or --out <path>).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function decodeXml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseArxivEntries(xml) {
  const found = new Map();
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  while ((match = entryRegex.exec(xml)) !== null) {
    const block = match[1];
    const idMatch = block.match(/<id>([\s\S]*?)<\/id>/);
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    const publishedMatch = block.match(/<published>([\s\S]*?)<\/published>/);
    if (!idMatch) continue;
    const rawId = decodeXml(idMatch[1]);
    const shortMatch = rawId.match(/([0-9]{4}\.[0-9]{4,5})(?:v[0-9]+)?$/);
    if (!shortMatch) continue;
    const baseId = shortMatch[1];
    found.set(baseId, {
      id: rawId,
      base_id: baseId,
      title: titleMatch ? decodeXml(titleMatch[1]) : '',
      published: publishedMatch ? decodeXml(publishedMatch[1]) : ''
    });
  }
  return found;
}

async function verifyArxivBatch(ids, timeoutMs = 15000) {
  const uniqueBaseIds = [...new Set(ids.map((id) => id.replace(/v[0-9]+$/i, '')))];
  const results = [];
  const batchSize = 20;

  for (let i = 0; i < uniqueBaseIds.length; i += batchSize) {
    const chunk = uniqueBaseIds.slice(i, i + batchSize);
    const url = `https://export.arxiv.org/api/query?id_list=${encodeURIComponent(chunk.join(','))}&max_results=${chunk.length}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'harness-index-source-verifier/0.1' }
      });
      if (!res.ok) {
        for (const id of chunk) {
          results.push({ arxiv_id: id, ok: false, status: res.status, title: null, error: `HTTP ${res.status}` });
        }
        continue;
      }
      const xml = await res.text();
      const map = parseArxivEntries(xml);
      for (const id of chunk) {
        const entry = map.get(id);
        if (entry && entry.title) {
          results.push({ arxiv_id: id, ok: true, status: 200, title: entry.title, published: entry.published });
        } else {
          results.push({ arxiv_id: id, ok: false, status: 404, title: null, error: 'Not returned by arXiv API' });
        }
      }
    } catch (err) {
      for (const id of chunk) {
        results.push({ arxiv_id: id, ok: false, status: 0, title: null, error: err instanceof Error ? err.message : String(err) });
      }
    } finally {
      clearTimeout(timer);
    }
  }
  return results;
}

async function checkWebUrl(url, timeoutMs = 12000) {
  const attempt = async (method) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method,
        redirect: 'manual',
        signal: controller.signal,
        headers: { 'User-Agent': 'harness-index-source-verifier/0.1' }
      });
      return { status: res.status, ok: res.status === 200 || res.status === 301 || res.status === 302 || res.status === 307 || res.status === 308 };
    } finally {
      clearTimeout(timer);
    }
  };

  const transientStatuses = new Set([429, 502, 503, 504]);
  const tryOnce = async () => {
    const head = await attempt('HEAD');
    if (head.ok) return { url, method: 'HEAD', status: head.status, ok: true };
    if (head.status === 405 || head.status === 403 || head.status === 400 || head.status === 303 || transientStatuses.has(head.status)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal,
          headers: { 'User-Agent': 'harness-index-source-verifier/0.4' }
        });
        const ok = res.status >= 200 && res.status < 400;
        return { url, method: 'GET', status: res.status, ok };
      } finally {
        clearTimeout(timer);
      }
    }
    return { url, method: 'HEAD', status: head.status, ok: false };
  };

  try {
    const first = await tryOnce();
    if (first.ok || !transientStatuses.has(first.status)) return first;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return await tryOnce();
  } catch (err) {
    return { url, method: 'HEAD', status: 0, ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function verifySourcesFile(sourcesPath, { outPath = null } = {}) {
  const doc = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'));
  const sources = doc.sources || [];
  const arxivSources = sources.filter((s) => s.arxiv_id);
  const webSources = sources.filter((s) => !s.arxiv_id);

  const arxivResults = await verifyArxivBatch(arxivSources.map((s) => s.arxiv_id));
  const webResults = new Array(webSources.length);
  const concurrency = 8;
  let cursor = 0;
  async function worker() {
    while (cursor < webSources.length) {
      const idx = cursor;
      cursor += 1;
      webResults[idx] = await checkWebUrl(webSources[idx].url);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, webSources.length) }, () => worker()));

  const arxivPassed = arxivResults.filter((r) => r.ok).length;
  const webPassed = webResults.filter((r) => r.ok).length;
  const receipt = {
    checked_at: new Date().toISOString(),
    sources_path: path.resolve(sourcesPath),
    total: sources.length,
    arxiv: { total: arxivResults.length, passed: arxivPassed, failed: arxivResults.length - arxivPassed, results: arxivResults },
    web: { total: webResults.length, passed: webPassed, failed: webResults.length - webPassed, results: webResults },
    all_passed: arxivPassed === arxivResults.length && webPassed === webResults.length
  };

  if (outPath) {
    fs.writeFileSync(outPath, `${JSON.stringify(receipt, null, 2)}\n`, 'utf8');
  }
  return receipt;
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const args = process.argv.slice(2);
  let sourcesPath = path.join(rootDir, 'dist', 'api', 'v1', 'sources.json');
  let outPath = path.join(rootDir, 'verify-sources-receipt.json');

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--out' && args[i + 1]) {
      outPath = args[i + 1];
      i += 1;
    } else if (!args[i].startsWith('-')) {
      sourcesPath = args[i];
    }
  }

  verifySourcesFile(sourcesPath, { outPath })
    .then((receipt) => {
      console.log(
        `SOURCES CHECK: total=${receipt.total} arxiv=${receipt.arxiv.passed}/${receipt.arxiv.total} web=${receipt.web.passed}/${receipt.web.total} receipt=${outPath}`
      );
      process.exit(receipt.all_passed ? 0 : 1);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
