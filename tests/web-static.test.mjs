import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runCli } from '../src/cli.mjs';
import { startServer } from '../src/server.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('Web workbench static & DOM contract', () => {
  const html = fs.readFileSync(path.join(ROOT_DIR, 'web', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(ROOT_DIR, 'web', 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT_DIR, 'web', 'styles.css'), 'utf8');

  it('removes hardcoded stale version and node counts from web/index.html', () => {
    assert.doesNotMatch(html, /REV 0\.3\.0/);
    assert.doesNotMatch(html, /78 Nodes \| 414 Edges/);
    assert.doesNotMatch(html, /harness-index v0\.3\.0/);
    assert.match(html, /id="footer-version"/);
  });

  it('includes all DOM hooks required by v0.4.0 and Black Amethyst v5 workbench controls', () => {
    const requiredIds = [
      'meta-rev',
      'meta-techniques',
      'meta-edges',
      'meta-recipes',
      'meta-playbooks',
      'meta-problems',
      'meta-sources',
      'meta-labs',
      'meta-seal',
      'cmdk-trigger',
      'cmdk-modal',
      'cmdk-input',
      'cmdk-results',
      'pillar-pills',
      'tier-pills',
      'tech-search',
      'tech-sort',
      'topology-title',
      'rec-symptom',
      'rec-pillar',
      'rec-regime',
      'rec-proof',
      'run-recommend',
      'recommend-output',
      'stats-strip',
      'toast-region',
      'footer-version'
    ];
    for (const id of requiredIds) {
      assert.ok(html.includes(`id="${id}"`), `Missing id="${id}" in web/index.html`);
    }
    // Unified ecosystem topbar links
    assert.match(html, /class="eco-topbar"/);
    assert.match(html, /https:\/\/www\.metaventionsai\.com\//);
    assert.match(html, /https:\/\/horizon\.metaventionsai\.com\//);
    assert.match(html, /https:\/\/hq\.metaventionsai\.com\//);
    assert.match(html, /Instrument\+Serif/);
    assert.match(html, /JetBrains\+Mono/);
  });

  it('wires WebCrypto Merkle proof verifier, auto-repair, recommender, Cmd+K spotlight, copy ergonomics, and deep-linking in web/app.js', () => {
    assert.match(js, /verifyMerkleProofBrowser/);
    assert.match(js, /\/api\/v1\/merkle-proof\/technique\//);
    assert.match(js, /\/api\/v1\/recommend-stack/);
    assert.match(js, /\/api\/v1\/stats/);
    assert.match(js, /apply-auto-repair/);
    assert.match(js, /applyUrlHash/);
    assert.match(js, /openCmdk/);
    assert.match(js, /renderQuickFilterPills/);
    assert.match(js, /buildTechniqueCitation/);
    assert.match(css, /\.eco-topbar/);
    assert.match(css, /\.telemetry-ribbon/);
    assert.match(css, /\.cmdk-modal/);
    assert.match(css, /\.filter-pill/);
    assert.match(css, /tabular-nums/);
    assert.match(css, /\.recommender-card/);
    assert.match(css, /\.stats-grid/);
    assert.match(css, /\.repair-bar/);
  });

  it('handles HTTP CORS preflight, 405 method guards, 404 routes, and CLI error exits cleanly', async () => {
    const { server, store, port } = await startServer({ rootDir: ROOT_DIR, port: 0, host: '127.0.0.1' });
    const base = `http://127.0.0.1:${port}`;
    try {
      const opt = await fetch(`${base}/mcp`, { method: 'OPTIONS' });
      assert.equal(opt.status, 204);
      assert.equal(opt.headers.get('access-control-allow-origin'), '*');

      const badMethodApi = await fetch(`${base}/api/v1/stats`, { method: 'POST' });
      assert.equal(badMethodApi.status, 405);

      const badMethodMcp = await fetch(`${base}/mcp`, { method: 'DELETE' });
      assert.equal(badMethodMcp.status, 405);

      const missingApi = await fetch(`${base}/api/v1/does-not-exist`);
      assert.equal(missingApi.status, 404);

      const missingTech = await fetch(`${base}/api/v1/techniques/nope-404`);
      assert.equal(missingTech.status, 404);

      const missingIds = await fetch(`${base}/api/v1/check-stack`);
      assert.equal(missingIds.status, 400);

      const missingSym = await fetch(`${base}/api/v1/diagnose`);
      assert.equal(missingSym.status, 400);

      const missingDiff = await fetch(`${base}/api/v1/diff-recipes?a=only-one`);
      assert.equal(missingDiff.status, 400);
    } finally {
      server.close();
      store.close();
    }

    assert.equal(runCli(['--help'], ROOT_DIR).exitCode, 0);
    assert.equal(runCli(['unknown-cmd'], ROOT_DIR).exitCode, 1);
    assert.equal(runCli(['get'], ROOT_DIR).exitCode, 1);
    assert.equal(runCli(['get', 'missing-tech'], ROOT_DIR).exitCode, 1);
    assert.equal(runCli(['merkle-proof', 'technique'], ROOT_DIR).exitCode, 1);
    assert.equal(runCli(['merkle-proof', 'technique', 'missing-tech'], ROOT_DIR).exitCode, 1);
  });
});
