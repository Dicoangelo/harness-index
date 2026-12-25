import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildIndex } from '../src/build.mjs';
import { runCli } from '../src/cli.mjs';
import { computeMerkleRoot, jcsStringify, verifyManifestSeal } from '../src/crypto.mjs';
import { MCP_RESOURCES, MCP_TOOLS, handleMcpRequest } from '../src/mcp.mjs';
import { scanHygiene } from '../src/schema.mjs';
import { startServer } from '../src/server.mjs';
import { MemoryStore, SqliteStore } from '../src/store.mjs';
import { validateCorpus } from '../src/validate.mjs';
import { parseYaml } from '../src/yaml.mjs';
import { verifyManifestFile } from '../verify.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('YAML parser', () => {
  it('parses nested maps, block/flow arrays, colons in URLs, and quoted escapes', () => {
    const sample = `
id: test-id
title: "Colon: Inside # Not Comment"
url: "https://arxiv.org/abs/2612.29384#section-1"
plain_url: https://example.org/path#frag
tags: [alpha, "beta, gamma"]
empty: []
nested:
  flag: true
  count: 42
  ratio: 0.75
  nothing: null
observations:
  - claim: "Claim one"
    metric: "10% delta"
    source_url: https://example.org/doc
    locator: "Table 1, p. 3"
  - claim: 'Single ''quoted'' claim'
    metric: "bound"
    source_url: "https://example.org/two"
    locator: "Section 2"
`;
    const parsed = parseYaml(sample);
    assert.equal(parsed.id, 'test-id');
    assert.equal(parsed.title, 'Colon: Inside # Not Comment');
    assert.equal(parsed.url, 'https://arxiv.org/abs/2612.29384#section-1');
    assert.equal(parsed.plain_url, 'https://example.org/path#frag');
    assert.deepEqual(parsed.tags, ['alpha', 'beta, gamma']);
    assert.deepEqual(parsed.empty, []);
    assert.equal(parsed.nested.flag, true);
    assert.equal(parsed.nested.count, 42);
    assert.equal(parsed.nested.ratio, 0.75);
    assert.equal(parsed.nested.nothing, null);
    assert.equal(parsed.observations.length, 2);
    assert.equal(parsed.observations[1].claim, "Single 'quoted' claim");
  });

  it('parses literal and folded block scalars', () => {
    const parsed = parseYaml('lit: |\n  line1\n  line2\nfold: >-\n  hello\n  world\n');
    assert.equal(parsed.lit, 'line1\nline2\n');
    assert.equal(parsed.fold, 'hello world');
  });
});

describe('Schema validation & hygiene', () => {
  it('validates the seed corpus cleanly', () => {
    const res = validateCorpus(ROOT_DIR);
    assert.equal(res.ok, true, res.errors.join('\n'));
    assert.ok(res.counts.techniques >= 3);
    assert.ok(res.counts.recipes >= 1);
    assert.ok(res.counts.playbooks >= 1);
    assert.ok(res.counts.open_problems >= 1);
    assert.ok(res.counts.labs >= 1);
  });

  it('rejects broken edges, self-edges, em dashes, and non-https URLs', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hi-val-'));
    try {
      fs.cpSync(path.join(ROOT_DIR, 'taxonomy.yaml'), path.join(tmp, 'taxonomy.yaml'));
      fs.cpSync(path.join(ROOT_DIR, 'techniques'), path.join(tmp, 'techniques'), { recursive: true });
      fs.cpSync(path.join(ROOT_DIR, 'recipes'), path.join(tmp, 'recipes'), { recursive: true });
      fs.cpSync(path.join(ROOT_DIR, 'playbooks'), path.join(tmp, 'playbooks'), { recursive: true });
      fs.cpSync(path.join(ROOT_DIR, 'open-problems'), path.join(tmp, 'open-problems'), { recursive: true });
      fs.cpSync(path.join(ROOT_DIR, 'labs'), path.join(tmp, 'labs'), { recursive: true });

      const target = path.join(tmp, 'techniques', 'livelock-defenses', 'p1-self-induced-livelock.md');
      let text = fs.readFileSync(target, 'utf8');
      text = text.replace('https://arxiv.org/abs/2612.29384', 'http://insecure.example.com');
      text = text.replace('requires: []', 'requires:\n    - p1-self-induced-livelock\n    - ghost-node');
      text += '\nBad dash \u2014 here.\n';
      fs.writeFileSync(target, text, 'utf8');

      const res = validateCorpus(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('self-edge')));
      assert.ok(res.errors.some((e) => e.includes('broken target "ghost-node"')));
      assert.ok(res.errors.some((e) => e.includes('em-dash')));
      assert.ok(res.errors.some((e) => e.includes('https://')));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('keeps repository text free of prohibited hygiene patterns', () => {
    const checkPaths = [
      'package.json',
      'taxonomy.yaml',
      'README.md',
      'verify.mjs',
      'vercel.json',
      'api/index.mjs',
      'web/index.html',
      'web/styles.css',
      'web/app.js'
    ];
    for (const rel of checkPaths) {
      const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      assert.deepEqual(scanHygiene(content, rel), []);
    }
  });
});

describe('Crypto canonicalization, Merkle seal & offline verifier', () => {
  it('canonicalizes objects identically regardless of insertion order (RFC 8785 JCS)', () => {
    assert.equal(jcsStringify({ b: 1, a: { d: 4, c: 3 } }), '{"a":{"c":3,"d":4},"b":1}');
    const r1 = computeMerkleRoot([
      { kind: 'technique', id: 'b', sha256: '11' },
      { kind: 'technique', id: 'a', sha256: '22' }
    ]);
    const r2 = computeMerkleRoot([
      { kind: 'technique', id: 'a', sha256: '22' },
      { kind: 'technique', id: 'b', sha256: '11' }
    ]);
    assert.equal(r1, r2);
  });

  it('builds dist artifacts, verifies clean seal (exit 0), and rejects 1-byte tamper (exit 1)', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hi-tamper-'));
    try {
      const isolatedDist = path.join(tmp, 'dist');
      const build = buildIndex(ROOT_DIR, { distDir: isolatedDist, writeSourcesMd: false });
      assert.ok(build.counts.techniques >= 81);

      const manifestPath = path.join(isolatedDist, 'api', 'v1', 'manifest.json');
      const clean = verifyManifestFile(manifestPath, { artifactsOnly: true });
      assert.equal(clean.valid, true, JSON.stringify(clean.checks));

      const cliOk = spawnSync(process.execPath, [path.join(ROOT_DIR, 'verify.mjs'), manifestPath, '--artifacts-only'], { encoding: 'utf8' });
      assert.equal(cliOk.status, 0, cliOk.stderr);
      assert.match(cliOk.stdout, /VERIFIED INDEX SEAL/);

      // Also verify the live dist/ manifest including corpus source hashes
      const liveManifest = path.join(ROOT_DIR, 'dist', 'api', 'v1', 'manifest.json');
      const liveClean = verifyManifestFile(liveManifest);
      assert.equal(liveClean.valid, true, JSON.stringify(liveClean.checks));

      const apiCopy = path.join(isolatedDist, 'api', 'v1');
      // Tamper 1 byte in index.jsonl
      const jsonlPath = path.join(apiCopy, 'index.jsonl');
      const origJsonl = fs.readFileSync(jsonlPath);
      const buf = Buffer.from(origJsonl);
      buf[5] = buf[5] === 0x61 ? 0x62 : 0x61;
      fs.writeFileSync(jsonlPath, buf);

      const tamperedArtifact = spawnSync(process.execPath, [path.join(ROOT_DIR, 'verify.mjs'), manifestPath, '--artifacts-only'], { encoding: 'utf8' });
      assert.equal(tamperedArtifact.status, 1);

      // Restore index.jsonl and tamper 1 byte in manifest.json signed_payload
      fs.writeFileSync(jsonlPath, origJsonl);
      const mObj = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      mObj.signed_payload.version = '0.1.1';
      fs.writeFileSync(manifestPath, JSON.stringify(mObj, null, 2));

      const tamperedManifest = spawnSync(process.execPath, [path.join(ROOT_DIR, 'verify.mjs'), manifestPath, '--artifacts-only'], { encoding: 'utf8' });
      assert.equal(tamperedManifest.status, 1);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('SQLite FTS5 vs MemoryStore parity & CLI', () => {
  it('matches across search, stack check, lineage, diagnose, diff, and seal verification', () => {
    const sqlitePath = path.join(ROOT_DIR, 'dist', 'harness-index.sqlite');
    const bundlePath = path.join(ROOT_DIR, 'dist', 'bundle.json');
    const sqlite = SqliteStore.fromFiles(sqlitePath, bundlePath);
    const memory = MemoryStore.fromFile(bundlePath);

    try {
      const queries = [
        {},
        { q: 'livelock' },
        { q: 'Ed25519' },
        { pillar: 'P5' },
        { symptom: 'silent-livelock' },
        { has_proof: true }
      ];
      for (const q of queries) {
        assert.deepEqual(sqlite.searchTechniques(q), memory.searchTechniques(q), `Mismatch for query ${JSON.stringify(q)}`);
      }

      assert.deepEqual(
        sqlite.checkStack(['p5-darwin-immune-v050']),
        memory.checkStack(['p5-darwin-immune-v050'])
      );
      assert.equal(sqlite.checkStack(['p5-darwin-immune-v050']).status, 'missing-requirements');
      assert.equal(
        sqlite.checkStack([
          'p5-darwin-immune-v050',
          'p3-ietf-rfc8032-ed25519',
          'p3-ietf-rfc8785-jcs',
          'p5-roy-vetterli-effective-rank'
        ]).status,
        'clean'
      );

      assert.deepEqual(
        sqlite.traceLineage('p5-darwin-immune-v050'),
        memory.traceLineage('p5-darwin-immune-v050')
      );
      assert.deepEqual(sqlite.diagnoseSymptom('silent-livelock'), memory.diagnoseSymptom('silent-livelock'));
      assert.deepEqual(
        sqlite.diffRecipes('metaventions-boundarycore-mlock-stack', 'frontier-alpha-quant-harness'),
        memory.diffRecipes('metaventions-boundarycore-mlock-stack', 'frontier-alpha-quant-harness')
      );
      assert.equal(verifyManifestSeal(sqlite.getManifest()).valid, true);
      assert.equal(sqlite.getManifest().signed_payload.version, '0.4.0');
      assert.equal(sqlite.getManifest().signed_payload.base_url, 'https://index.metaventionsai.com');
      assert.equal(sqlite.getGraph().nodes.length, 81);
      assert.equal(sqlite.getGraph().edges.length, 436);
      assert.equal(sqlite.listPlaybooks().length, 11);
      assert.deepEqual(
        sqlite.diagnoseSymptom('pre-trust-hook-poisoning'),
        memory.diagnoseSymptom('pre-trust-hook-poisoning')
      );
      assert.equal(sqlite.diagnoseSymptom('pre-trust-hook-poisoning').playbooks.length, 1);
      assert.ok(sqlite.getTechnique('p1-pindrop-cryptographic-context-capsules'));
      assert.ok(sqlite.getTechnique('p3-seamforge-formal-physical-compiler'));
      assert.ok(sqlite.getTechnique('p6-pinforge-cross-silo-sealed-rd'));
      assert.ok(sqlite.getTechnique('p3-ai-hulud-pre-trust-hook-firewall'));
      assert.ok(sqlite.getTechnique('p6-empirical-harness-tax-telemetry'));
      assert.ok(sqlite.getTechnique('p3-vharness-microkernel-verus'));
      assert.ok(sqlite.getTechnique('p3-capproof-execution-lease'));
      assert.ok(sqlite.getTechnique('p1-latentjoin-mla-kv-spectral-guard'));
      assert.ok(sqlite.getTechnique('p4-multi-agent-contagion-compute-boundary'));
      assert.ok(sqlite.getTechnique('p3-post-quantum-pre-q-day-transition'));
      assert.ok(sqlite.getTechnique('p5-proof-carrying-scientific-quant-verification'));

      // All 10/10 recipes must pass checkStack cleanly with zero conflicts and zero missing requirements.
      const recipes = sqlite.listRecipes();
      assert.equal(recipes.length, 10);
      for (const recipe of recipes) {
        const scSqlite = sqlite.checkStack(recipe.techniques);
        const scMemory = memory.checkStack(recipe.techniques);
        assert.deepEqual(scSqlite, scMemory, `Store mismatch on recipe ${recipe.id}`);
        assert.equal(scSqlite.status, 'clean', `Recipe ${recipe.id} expected clean, got ${scSqlite.status}: ${JSON.stringify({ conflicts: scSqlite.conflicts, missing: scSqlite.missing_requirements })}`);
        assert.equal(scSqlite.conflicts.length, 0);
        assert.equal(scSqlite.missing_requirements.length, 0);
      }
    } finally {
      sqlite.close();
      memory.close();
    }
  });

  it('executes CLI commands cleanly', () => {
    const search = runCli(['search', 'livelock'], ROOT_DIR);
    assert.equal(search.exitCode, 0);
    assert.ok(JSON.parse(search.output).total >= 1);

    const check = runCli(['check-stack', 'p5-darwin-immune-v050'], ROOT_DIR);
    assert.equal(check.exitCode, 0);
    assert.equal(JSON.parse(check.output).status, 'missing-requirements');

    const labs = runCli(['labs'], ROOT_DIR);
    assert.equal(labs.exitCode, 0);
    assert.equal(JSON.parse(labs.output).count, 10);

    const seal = runCli(['verify-seal'], ROOT_DIR);
    assert.equal(seal.exitCode, 0);
    assert.equal(JSON.parse(seal.output).valid, true);
  });
});

describe('HTTP REST API, Scalar /docs/, and Remote Streamable HTTP MCP', () => {
  it('serves all REST endpoints, /docs/, workbench, and 17 MCP tools + 4 resources', async () => {
    const { server, port } = await startServer({ rootDir: ROOT_DIR, port: 0, host: '127.0.0.1' });
    const base = `http://127.0.0.1:${port}`;
    try {
      const paths = [
        '/',
        '/styles.css',
        '/app.js',
        '/docs/',
        '/AGENTS.md',
        '/llms.txt',
        '/api/v1/manifest.json',
        '/api/v1/index.jsonl',
        '/api/v1/graph.json',
        '/api/v1/sources.json',
        '/api/v1/openapi.json',
        '/api/v1/taxonomy',
        '/api/v1/search?q=ed25519',
        '/api/v1/techniques/p1-meta-vengine-mlock-lease',
        '/api/v1/check-stack?ids=p1-self-induced-livelock,p1-meta-vengine-mlock-lease',
        '/api/v1/diagnose?symptom=silent-livelock',
        '/api/v1/lineage/p5-darwin-immune-v050',
        '/api/v1/recipes',
        '/api/v1/recipes/metaventions-boundarycore-mlock-stack',
        '/api/v1/diff-recipes?a=metaventions-boundarycore-mlock-stack&b=frontier-alpha-quant-harness',
        '/api/v1/playbooks',
        '/api/v1/open-problems',
        '/api/v1/labs',
        '/api/v1/labs/metaventions-ai'
      ];
      for (const p of paths) {
        const res = await fetch(`${base}${p}`);
        assert.equal(res.status, 200, `Expected 200 for ${p}, got ${res.status}`);
      }

      const docsHtml = await (await fetch(`${base}/docs/`)).text();
      assert.match(docsHtml, /@scalar\/api-reference/);
      assert.match(docsHtml, /<link rel="canonical" href="https:\/\/index\.metaventionsai\.com\/docs\/" \/>/);
      assert.match(docsHtml, /https:\/\/horizon\.metaventionsai\.com\//);
      assert.match(docsHtml, /https:\/\/www\.metaventionsai\.com\//);

      // Workbench SEO, canonical link, JSON-LD, and ecosystem backlinks
      const homeRes = await fetch(`${base}/`);
      const homeHtml = await homeRes.text();
      assert.equal(homeRes.headers.get('x-robots-tag'), null);
      assert.match(homeHtml, /<link rel="canonical" href="https:\/\/index\.metaventionsai\.com\/" \/>/);
      assert.match(homeHtml, /https:\/\/horizon\.metaventionsai\.com\//);
      assert.match(homeHtml, /https:\/\/www\.metaventionsai\.com\//);
      const jsonLdMatch = homeHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      assert.ok(jsonLdMatch, 'Expected Dataset JSON-LD block in web/index.html');
      const jsonLd = JSON.parse(jsonLdMatch[1]);
      assert.equal(jsonLd.url, 'https://index.metaventionsai.com/');
      assert.equal(jsonLd.publisher.url, 'https://www.metaventionsai.com/');
      assert.ok(jsonLd.relatedLink.includes('https://horizon.metaventionsai.com/'));

      // robots.txt and sitemap.xml on canonical host
      const robotsRes = await fetch(`${base}/robots.txt`);
      assert.equal(robotsRes.status, 200);
      assert.match(robotsRes.headers.get('content-type') || '', /text\/plain/);
      assert.equal(robotsRes.headers.get('x-robots-tag'), null);
      const robotsText = await robotsRes.text();
      assert.match(robotsText, /Allow: \//);
      assert.match(robotsText, /Sitemap: https:\/\/index\.metaventionsai\.com\/sitemap\.xml/);

      const sitemapRes = await fetch(`${base}/sitemap.xml`);
      assert.equal(sitemapRes.status, 200);
      assert.match(sitemapRes.headers.get('content-type') || '', /application\/xml/);
      const sitemapXml = await sitemapRes.text();
      assert.match(sitemapXml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
      assert.match(sitemapXml, /<loc>https:\/\/index\.metaventionsai\.com\/<\/loc>/);
      assert.match(sitemapXml, /<loc>https:\/\/index\.metaventionsai\.com\/docs\/<\/loc>/);
      assert.doesNotMatch(sitemapXml, /vercel\.app/);

      // Preview *.vercel.app host must send X-Robots-Tag: noindex, nofollow and disallow crawling
      const previewHome = await fetch(`${base}/`, { headers: { 'X-Forwarded-Host': 'harness-index.vercel.app' } });
      assert.equal(previewHome.status, 200);
      assert.equal(previewHome.headers.get('x-robots-tag'), 'noindex, nofollow');

      const previewRobots = await fetch(`${base}/robots.txt`, { headers: { 'X-Forwarded-Host': 'harness-index-preview.vercel.app' } });
      assert.equal(previewRobots.status, 200);
      assert.equal(previewRobots.headers.get('x-robots-tag'), 'noindex, nofollow');
      assert.match(await previewRobots.text(), /Disallow: \//);

      const previewSitemap = await fetch(`${base}/sitemap.xml`, { headers: { 'X-Forwarded-Host': 'harness-index.vercel.app' } });
      assert.equal(previewSitemap.status, 200);
      assert.equal(previewSitemap.headers.get('x-robots-tag'), 'noindex, nofollow');
      assert.doesNotMatch(await previewSitemap.text(), /vercel\.app/);

      // vercel.json enforces rewrites and *.vercel.app edge noindex headers
      const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8'));
      assert.ok(vercelCfg.rewrites.some((r) => r.source === '/robots.txt'));
      assert.ok(vercelCfg.rewrites.some((r) => r.source === '/sitemap.xml'));
      assert.ok(
        vercelCfg.headers.some(
          (h) =>
            Array.isArray(h.has) &&
            h.has.some((c) => c.type === 'host' && String(c.value).includes('vercel')) &&
            h.headers.some((hdr) => hdr.key === 'X-Robots-Tag' && hdr.value === 'noindex, nofollow')
        )
      );

      // llms.txt includes ecosystem links and sitemap
      const llmsTxt = await (await fetch(`${base}/llms.txt`)).text();
      assert.match(llmsTxt, /https:\/\/horizon\.metaventionsai\.com\//);
      assert.match(llmsTxt, /https:\/\/www\.metaventionsai\.com\//);
      assert.match(llmsTxt, /https:\/\/index\.metaventionsai\.com\/sitemap\.xml/);

      // MCP initialize
      const initRes = await fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} })
      }).then((r) => r.json());
      assert.equal(initRes.result.serverInfo.name, 'harness-index');

      // MCP tools/list -> 17 exact read-only tools
      const toolsRes = await fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
      }).then((r) => r.json());
      assert.equal(toolsRes.result.tools.length, 17);
      assert.equal(MCP_TOOLS.length, 17);

      // MCP resources/list -> 4 exact resources
      const resList = await fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'resources/list' })
      }).then((r) => r.json());
      assert.equal(resList.result.resources.length, 4);
      assert.equal(MCP_RESOURCES.length, 4);

      // MCP tools/call verify_manifest_seal
      const callSeal = await fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 4,
          method: 'tools/call',
          params: { name: 'verify_manifest_seal', arguments: {} }
        })
      }).then((r) => r.json());
      const sealData = JSON.parse(callSeal.result.content[0].text);
      assert.equal(sealData.valid, true);
      assert.equal(sealData.pqc_reserved_alg, 'ML-DSA-65');

      // MCP resources/read harness://lite-graph
      const readRes = await fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 5,
          method: 'resources/read',
          params: { uri: 'harness://lite-graph' }
        })
      }).then((r) => r.json());
      const graphObj = JSON.parse(readRes.result.contents[0].text);
      assert.ok(graphObj.edges.length >= 2);
    } finally {
      server.close();
    }
  });

  it('handles direct handleMcpRequest errors, query alias, and strict schema validation', () => {
    const store = MemoryStore.fromFile(path.join(ROOT_DIR, 'dist', 'bundle.json'));
    const badTool = handleMcpRequest(store, { jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'nope' } });
    assert.equal(badTool.error.code, -32602);
    const badRes = handleMcpRequest(store, { jsonrpc: '2.0', id: 10, method: 'resources/read', params: { uri: 'harness://nope' } });
    assert.equal(badRes.error.code, -32002);

    // query alias matches q for search_techniques
    const byQ = handleMcpRequest(store, {
      jsonrpc: '2.0',
      id: 11,
      method: 'tools/call',
      params: { name: 'search_techniques', arguments: { q: 'livelock' } }
    });
    const byQuery = handleMcpRequest(store, {
      jsonrpc: '2.0',
      id: 12,
      method: 'tools/call',
      params: { name: 'search_techniques', arguments: { query: 'livelock' } }
    });
    const parsedQ = JSON.parse(byQ.result.content[0].text);
    const parsedQuery = JSON.parse(byQuery.result.content[0].text);
    assert.equal(parsedQuery.total, 14);
    assert.deepEqual(parsedQuery, parsedQ);

    // Strict additionalProperties: false enforcement across MCP tools
    const bogusSearch = handleMcpRequest(store, {
      jsonrpc: '2.0',
      id: 13,
      method: 'tools/call',
      params: { name: 'search_techniques', arguments: { bogus_param: 1 } }
    });
    assert.equal(bogusSearch.error.code, -32602);

    const bogusManifest = handleMcpRequest(store, {
      jsonrpc: '2.0',
      id: 14,
      method: 'tools/call',
      params: { name: 'get_manifest', arguments: { extra: true } }
    });
    assert.equal(bogusManifest.error.code, -32602);

    const bogusStack = handleMcpRequest(store, {
      jsonrpc: '2.0',
      id: 15,
      method: 'tools/call',
      params: { name: 'check_stack', arguments: { ids: ['p5-darwin-immune-v050'], unknown_flag: true } }
    });
    assert.equal(bogusStack.error.code, -32602);

    const badType = handleMcpRequest(store, {
      jsonrpc: '2.0',
      id: 16,
      method: 'tools/call',
      params: { name: 'search_techniques', arguments: { limit: '10' } }
    });
    assert.equal(badType.error.code, -32602);

    const badArgsShape = handleMcpRequest(store, {
      jsonrpc: '2.0',
      id: 17,
      method: 'tools/call',
      params: { name: 'list_recipes', arguments: ['not-an-object'] }
    });
    assert.equal(badArgsShape.error.code, -32602);

    const missingReq = handleMcpRequest(store, {
      jsonrpc: '2.0',
      id: 18,
      method: 'tools/call',
      params: { name: 'get_technique', arguments: {} }
    });
    assert.equal(missingReq.error.code, -32602);
  });

  it('verifies the Ed25519 manifest seal via WebCrypto (browser parity)', async () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'dist', 'api', 'v1', 'manifest.json'), 'utf8'));
    const canonicalBytes = new TextEncoder().encode(jcsStringify(manifest.signed_payload));
    const spki = Uint8Array.from(Buffer.from(manifest.seal.public_key_spki_b64, 'base64'));
    const sig = Uint8Array.from(Buffer.from(manifest.seal.signature_b64, 'base64'));
    const pubKey = await globalThis.crypto.subtle.importKey('spki', spki, { name: 'Ed25519' }, true, ['verify']);
    const ok = await globalThis.crypto.subtle.verify({ name: 'Ed25519' }, pubKey, sig, canonicalBytes);
    assert.equal(ok, true);
  });

  it('serves MCP over stdio transport cleanly', () => {
    const input = [
      JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
      JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'resources/list' }),
      JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'prompts/list' })
    ].join('\n') + '\n';
    const proc = spawnSync(process.execPath, [path.join(ROOT_DIR, 'src', 'mcp.mjs'), '--stdio'], {
      input,
      encoding: 'utf8'
    });
    assert.equal(proc.status, 0, proc.stderr);
    const lines = proc.stdout.trim().split('\n').map((l) => JSON.parse(l));
    assert.equal(lines[0].result.tools.length, 17);
    assert.equal(lines[1].result.resources.length, 4);
    assert.equal(lines[2].result.prompts.length, 3);
  });
});
