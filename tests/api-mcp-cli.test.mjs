import assert from 'node:assert/strict';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runCli } from '../src/cli.mjs';
import { MCP_PROMPTS, MCP_RESOURCES, MCP_TOOLS, handleMcpRequest } from '../src/mcp.mjs';
import { startServer } from '../src/server.mjs';
import { MemoryStore } from '../src/store.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('HTTP hardening, OpenAPI parity, new v0.4.0 endpoints & MCP prompts', () => {
  let server;
  let store;
  let base;

  before(async () => {
    const started = await startServer({ rootDir: ROOT_DIR, port: 0, host: '127.0.0.1' });
    server = started.server;
    store = started.store;
    base = `http://127.0.0.1:${started.port}`;
  });

  after(() => {
    server.close();
    store.close();
  });

  it('serves /api/v1/health, /api/v1/stats, /api/v1/recommend-stack, and /api/v1/merkle-proof/{kind}/{id}', async () => {
    const health = await (await fetch(`${base}/api/v1/health`)).json();
    assert.equal(health.status, 'ok');
    assert.equal(health.version, '0.4.0');
    assert.equal(health.seal_valid, true);
    assert.equal(health.mcp.tools, 17);
    assert.equal(health.mcp.resources, 4);
    assert.equal(health.mcp.prompts, 3);

    const stats = await (await fetch(`${base}/api/v1/stats`)).json();
    assert.equal(stats.counts.techniques, 81);
    assert.equal(stats.graph_metrics.dag_acyclic.requires, true);

    const rec = await (await fetch(`${base}/api/v1/recommend-stack?symptoms=silent-livelock&max_techniques=6`)).json();
    assert.equal(rec.stack_check.status, 'clean');
    assert.ok(rec.covered_symptoms.includes('silent-livelock'));

    const mpRes = await fetch(`${base}/api/v1/merkle-proof/technique/p1-pindrop-cryptographic-context-capsules`);
    assert.equal(mpRes.status, 200);
    const mp = await mpRes.json();
    assert.equal(mp.verified, true);
    assert.ok(mp.proof.length >= 6);

    // Invalid kind -> 400; missing entry -> 404
    const badKind = await fetch(`${base}/api/v1/merkle-proof/invalid/foo`);
    assert.equal(badKind.status, 400);
    const missEntry = await fetch(`${base}/api/v1/merkle-proof/technique/does-not-exist`);
    assert.equal(missEntry.status, 404);
  });

  it('maintains 100% OpenAPI 3.1 route parity across all REST and MCP paths', async () => {
    const spec = await (await fetch(`${base}/api/v1/openapi.json`)).json();
    assert.equal(spec.openapi, '3.1.0');
    assert.equal(spec.info.version, '0.4.0');

    const expectedPaths = [
      '/api/v1/health',
      '/api/v1/stats',
      '/api/v1/taxonomy',
      '/api/v1/verify-seal',
      '/api/v1/merkle-proof/{kind}/{id}',
      '/api/v1/manifest.json',
      '/api/v1/index.jsonl',
      '/api/v1/graph.json',
      '/api/v1/sources.json',
      '/api/v1/openapi.json',
      '/api/v1/search',
      '/api/v1/techniques/{id}',
      '/api/v1/check-stack',
      '/api/v1/recommend-stack',
      '/api/v1/diagnose',
      '/api/v1/lineage/{id}',
      '/api/v1/recipes',
      '/api/v1/recipes/{id}',
      '/api/v1/diff-recipes',
      '/api/v1/playbooks',
      '/api/v1/open-problems',
      '/api/v1/labs',
      '/api/v1/labs/{id}',
      '/mcp'
    ];
    for (const p of expectedPaths) {
      assert.ok(spec.paths[p], `Missing OpenAPI path: ${p}`);
    }
    assert.ok(spec.paths['/mcp'].get, 'Missing GET /mcp in OpenAPI');
    assert.ok(spec.paths['/mcp'].post, 'Missing POST /mcp in OpenAPI');
  });

  it('handles HEAD requests with empty body + Content-Length and supports ETag / 304 Not Modified', async () => {
    const headRes = await fetch(`${base}/api/v1/stats`, { method: 'HEAD' });
    assert.equal(headRes.status, 200);
    assert.ok(Number(headRes.headers.get('content-length')) > 100);
    assert.equal(await headRes.text(), '');

    const first = await fetch(`${base}/api/v1/manifest.json`);
    assert.equal(first.status, 200);
    const etag = first.headers.get('etag');
    assert.ok(etag && etag.startsWith('"'));

    const cached = await fetch(`${base}/api/v1/manifest.json`, {
      headers: { 'If-None-Match': etag }
    });
    assert.equal(cached.status, 304);
    assert.equal(await cached.text(), '');
  });

  it('sets security headers and rejects malformed URL encodings cleanly with 400', async () => {
    const res = await fetch(`${base}/api/v1/health`);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.match(res.headers.get('permissions-policy') || '', /camera=\(\)/);

    const badEnc = await fetch(`${base}/api/v1/techniques/%E0%A4%A`);
    assert.equal(badEnc.status, 400);

    const badLineage = await fetch(`${base}/api/v1/lineage/%ZZ`);
    assert.equal(badLineage.status, 400);
  });

  it('enforces POST /mcp body size limit (413) and JSON-RPC batch bounds (400)', async () => {
    const oversized = 'a'.repeat(140 * 1024);
    const tooBig = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping', params: { pad: oversized } })
    });
    assert.equal(tooBig.status, 413);

    const emptyBatch = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '[]'
    });
    assert.equal(emptyBatch.status, 400);

    const hugeBatch = Array.from({ length: 26 }, (_, i) => ({ jsonrpc: '2.0', id: i, method: 'ping' }));
    const overBatch = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hugeBatch)
    });
    assert.equal(overBatch.status, 400);

    // Valid batch succeeds
    const okBatch = await fetch(`${base}/mcp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify([
        { jsonrpc: '2.0', id: 1, method: 'ping' },
        { jsonrpc: '2.0', id: 2, method: 'prompts/list' }
      ])
    });
    assert.equal(okBatch.status, 200);
    const arr = await okBatch.json();
    assert.equal(arr.length, 2);
    assert.equal(arr[1].result.prompts.length, 3);
  });

  it('exposes GET /mcp discovery, 17 tools, 4 resources, and 3 MCP prompts end-to-end', async () => {
    const info = await (await fetch(`${base}/mcp`)).json();
    assert.equal(info.tools_count, 17);
    assert.equal(info.resources_count, 4);
    assert.equal(info.prompts_count, 3);
    assert.equal(MCP_TOOLS.length, 17);
    assert.equal(MCP_RESOURCES.length, 4);
    assert.equal(MCP_PROMPTS.length, 3);

    const postMcp = (body) =>
      fetch(`${base}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).then((r) => r.json());

    const init = await postMcp({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    assert.ok(init.result.capabilities.prompts);

    const taxRes = await postMcp({
      jsonrpc: '2.0',
      id: 2,
      method: 'resources/read',
      params: { uri: 'harness://taxonomy' }
    });
    const taxObj = JSON.parse(taxRes.result.contents[0].text);
    assert.equal(taxObj.version, '0.4.0');

    const proofCall = await postMcp({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'get_merkle_proof',
        arguments: { kind: 'technique', id: 'p3-seamforge-formal-physical-compiler' }
      }
    });
    assert.equal(JSON.parse(proofCall.result.content[0].text).verified, true);

    const statsCall = await postMcp({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_corpus_stats', arguments: {} }
    });
    assert.equal(JSON.parse(statsCall.result.content[0].text).counts.techniques, 81);

    const recCall = await postMcp({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'recommend_stack', arguments: { symptoms: ['post-compaction-amnesia'], max_techniques: 5 } }
    });
    assert.equal(JSON.parse(recCall.result.content[0].text).stack_check.status, 'clean');

    // Invalid enum rejected by strict schema validator
    const badEnum = await postMcp({
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: { name: 'get_merkle_proof', arguments: { kind: 'bogus', id: 'x' } }
    });
    assert.equal(badEnum.error.code, -32602);

    // Prompts list + get
    const p1 = await postMcp({
      jsonrpc: '2.0',
      id: 7,
      method: 'prompts/get',
      params: { name: 'audit_harness_stack', arguments: { ids: 'p1-pindrop-cryptographic-context-capsules' } }
    });
    assert.equal(p1.result.messages.length, 1);
    assert.match(p1.result.messages[0].content.text, /missing-requirements/);

    const p2 = await postMcp({
      jsonrpc: '2.0',
      id: 8,
      method: 'prompts/get',
      params: { name: 'triage_model7_failure', arguments: { symptom: 'silent-livelock' } }
    });
    assert.match(p2.result.messages[0].content.text, /silent-livelock/);

    const p3 = await postMcp({
      jsonrpc: '2.0',
      id: 9,
      method: 'prompts/get',
      params: { name: 'design_frontier_harness', arguments: { horizon_regime: 'multi-day-autonomous' } }
    });
    assert.match(p3.result.messages[0].content.text, /multi-day-autonomous/);

    // Missing required prompt arg -> -32602
    const badPrompt = await postMcp({
      jsonrpc: '2.0',
      id: 10,
      method: 'prompts/get',
      params: { name: 'triage_model7_failure', arguments: {} }
    });
    assert.equal(badPrompt.error.code, -32602);
  });

  it('rejects unknown prompt names in direct handleMcpRequest', () => {
    const mem = MemoryStore.fromFile(path.join(ROOT_DIR, 'dist', 'bundle.json'));
    const res = handleMcpRequest(mem, {
      jsonrpc: '2.0',
      id: 99,
      method: 'prompts/get',
      params: { name: 'nonexistent_prompt', arguments: {} }
    });
    assert.equal(res.error.code, -32602);
  });

  it('runs all new v0.4.0 CLI commands in both JSON and table formats', () => {
    const getCmd = runCli(['get', 'p1-pindrop-cryptographic-context-capsules'], ROOT_DIR);
    assert.equal(getCmd.exitCode, 0);
    assert.equal(JSON.parse(getCmd.output).id, 'p1-pindrop-cryptographic-context-capsules');

    const recJson = runCli(['recommend', '--symptoms', 'silent-livelock', '--max', '5'], ROOT_DIR);
    assert.equal(recJson.exitCode, 0);
    assert.equal(JSON.parse(recJson.output).stack_check.status, 'clean');

    const recTbl = runCli(['recommend', '--symptoms', 'silent-livelock', '--format', 'table'], ROOT_DIR);
    assert.equal(recTbl.exitCode, 0);
    assert.match(recTbl.output, /Stack status: clean/);

    const mpCmd = runCli(['merkle-proof', 'technique', 'p6-pinforge-cross-silo-sealed-rd'], ROOT_DIR);
    assert.equal(mpCmd.exitCode, 0);
    assert.equal(JSON.parse(mpCmd.output).verified, true);

    const statsJson = runCli(['stats'], ROOT_DIR);
    assert.equal(statsJson.exitCode, 0);
    assert.equal(JSON.parse(statsJson.output).counts.techniques, 81);

    const statsTbl = runCli(['stats', '--format', 'table'], ROOT_DIR);
    assert.equal(statsTbl.exitCode, 0);
    assert.match(statsTbl.output, /harness-index v0\.4\.0/);

    const recipesTbl = runCli(['recipes', '--format', 'table'], ROOT_DIR);
    assert.equal(recipesTbl.exitCode, 0);
    assert.match(recipesTbl.output, /metaventions-boundarycore-mlock-stack/);

    const playbooksTbl = runCli(['playbooks', '--symptom', 'silent-livelock', '--format', 'table'], ROOT_DIR);
    assert.equal(playbooksTbl.exitCode, 0);
    assert.match(playbooksTbl.output, /silent-livelock/);

    const problemsTbl = runCli(['open-problems', '--pillar', 'P3', '--format', 'table'], ROOT_DIR);
    assert.equal(problemsTbl.exitCode, 0);
    assert.match(problemsTbl.output, /P3/);

    const searchTbl = runCli(['search', 'merkle', '--sort', 'relevance', '--limit', '5', '--format', 'table'], ROOT_DIR);
    assert.equal(searchTbl.exitCode, 0);
    assert.match(searchTbl.output, /sort=relevance/);

    const checkTbl = runCli(['check-stack', 'p1-pindrop-cryptographic-context-capsules', '--format', 'table'], ROOT_DIR);
    assert.equal(checkTbl.exitCode, 0);
    assert.match(checkTbl.output, /AUTO_REPAIRED_STACK:/);
  });
});
