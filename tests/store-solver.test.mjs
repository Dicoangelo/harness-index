import assert from 'node:assert/strict';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { MemoryStore, SqliteStore } from '../src/store.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('Store parity, search sorting/pagination, stack auto-repair & recommender', () => {
  let sqlite;
  let memory;

  before(() => {
    const sqlitePath = path.join(ROOT_DIR, 'dist', 'harness-index.sqlite');
    const bundlePath = path.join(ROOT_DIR, 'dist', 'bundle.json');
    sqlite = SqliteStore.fromFiles(sqlitePath, bundlePath);
    memory = MemoryStore.fromFile(bundlePath);
  });

  after(() => {
    sqlite.close();
    memory.close();
  });

  it('maintains byte-identical search parity across sort modes, tags, aliases, and pagination', () => {
    const queries = [
      { q: 'livelock', sort: 'relevance', limit: 10 },
      { q: 'merkle', sort: 'tier', limit: 10 },
      { q: 'precompact-firewall' },
      { q: 'wrap-ccx' },
      { q: 'sealed-rd-ledger' },
      { tag: 'pindrop' },
      { tag: 'LEAN4' },
      { pillar: 'P3', sort: 'tier', offset: 2, limit: 5 },
      { pillar: 'P1', has_proof: true, sort: 'id' },
      { offset: 10, limit: 15, sort: 'id' }
    ];
    for (const q of queries) {
      const sRes = sqlite.searchTechniques(q);
      const mRes = memory.searchTechniques(q);
      assert.deepEqual(sRes, mRes, `Parity mismatch for ${JSON.stringify(q)}`);
    }

    // Verify alias matching actually finds the v0.4.0 specs
    assert.ok(sqlite.searchTechniques({ q: 'precompact-firewall' }).results.some((r) => r.id === 'p1-pindrop-cryptographic-context-capsules'));
    assert.ok(sqlite.searchTechniques({ q: 'wrap-ccx' }).results.some((r) => r.id === 'p3-seamforge-formal-physical-compiler'));
    assert.ok(sqlite.searchTechniques({ q: 'sealed-rd-ledger' }).results.some((r) => r.id === 'p6-pinforge-cross-silo-sealed-rd'));

    // Verify tier sort puts T1 before T2 before T3
    const byTier = sqlite.searchTechniques({ sort: 'tier', limit: 100 });
    const rank = { T1: 1, T2: 2, T3: 3, T4: 4, T5: 5 };
    for (let i = 1; i < byTier.results.length; i += 1) {
      assert.ok(rank[byTier.results[i - 1].evidence_tier] <= rank[byTier.results[i].evidence_tier]);
    }

    // Verify offset + limit slices consistently
    const page1 = sqlite.searchTechniques({ sort: 'id', offset: 0, limit: 5 });
    const page2 = sqlite.searchTechniques({ sort: 'id', offset: 5, limit: 5 });
    const combined = sqlite.searchTechniques({ sort: 'id', offset: 0, limit: 10 });
    assert.deepEqual([...page1.results, ...page2.results], combined.results);
  });

  it('computes transitive missing prerequisites, conflict-aware auto-repair, and recommended synergies', () => {
    const check = sqlite.checkStack(['p1-pindrop-cryptographic-context-capsules']);
    assert.deepEqual(check, memory.checkStack(['p1-pindrop-cryptographic-context-capsules']));
    assert.equal(check.status, 'missing-requirements');
    assert.ok(check.transitive_missing_requirements.some((m) => m.id === 'p3-ietf-rfc8032-ed25519'));
    assert.ok(check.transitive_missing_requirements.some((m) => m.id === 'p3-ietf-rfc8785-jcs'));
    assert.equal(check.repair_blocked_by_conflict.length, 0);
    assert.ok(check.recommended_synergies.length > 0);
    assert.ok(check.recommended_synergies.length <= 5);

    // Applying auto_repaired_stack yields a clean stack
    const repaired = sqlite.checkStack(check.auto_repaired_stack);
    assert.equal(repaired.status, 'clean');
    assert.equal(repaired.conflicts.length, 0);
    assert.equal(repaired.missing_requirements.length, 0);
    assert.equal(repaired.transitive_missing_requirements.length, 0);
  });

  it('detects conflicts accurately in checkStack', () => {
    const res = sqlite.checkStack(['p1-meta-vengine-mlock-lease', 'p1-marginal-utility-gating']);
    assert.deepEqual(res, memory.checkStack(['p1-meta-vengine-mlock-lease', 'p1-marginal-utility-gating']));
    assert.equal(res.status, 'conflict');
    assert.equal(res.conflicts.length, 1);
  });

  it('recommends conflict-free, prerequisite-closed stacks across symptoms, regimes, and proof constraints', () => {
    const scenarios = [
      { symptoms: ['silent-livelock'], max_techniques: 6 },
      { symptoms: ['post-compaction-amnesia', 'pre-trust-hook-poisoning'], max_techniques: 6 },
      { symptoms: ['circular-eval-overfit'], proof_only: true, max_techniques: 6 },
      { pillar: 'P3', horizon_regime: 'multi-day-autonomous', optimizes: ['audit-verifiability'], max_techniques: 5 },
      { optimizes: ['invariant-retention', 'loop-safety'], max_techniques: 5 },
      { max_techniques: 4 }
    ];

    for (const opts of scenarios) {
      const sRec = sqlite.recommendStack(opts);
      const mRec = memory.recommendStack(opts);
      assert.deepEqual(sRec, mRec, `recommendStack parity mismatch for ${JSON.stringify(opts)}`);
      assert.ok(sRec.recommended_ids.length > 0, `Expected recommendations for ${JSON.stringify(opts)}`);
      assert.ok(sRec.recommended_ids.length <= opts.max_techniques);
      assert.equal(sRec.stack_check.status, 'clean', `Recommended stack not clean: ${JSON.stringify(sRec.stack_check)}`);
      assert.equal(sRec.stack_check.conflicts.length, 0);
      assert.equal(sRec.stack_check.missing_requirements.length, 0);
      assert.equal(sRec.stack_check.transitive_missing_requirements.length, 0);
      // Never recommends fails-at-model-7 techniques
      for (const r of sRec.recommendations) {
        assert.notEqual(r.verdict, 'fails-at-model-7');
      }
    }
  });

  it('computes accurate corpus stats, proof coverage, and graph hub metrics identically across stores', () => {
    const sStats = sqlite.getCorpusStats();
    const mStats = memory.getCorpusStats();
    assert.deepEqual(sStats, mStats);
    assert.equal(sStats.version, '0.4.0');
    assert.equal(sStats.counts.techniques, 81);
    assert.equal(sStats.counts.edges, 436);
    assert.equal(sStats.graph_metrics.nodes, 81);
    assert.equal(sStats.graph_metrics.dag_acyclic.requires, true);
    assert.equal(sStats.graph_metrics.dag_acyclic.evolved_from, true);
    assert.equal(sStats.graph_metrics.top_hubs.length, 10);
    assert.ok(sStats.proof_coverage.techniques_with_proof >= 12);
    const pillarSum = Object.values(sStats.by_pillar).reduce((a, b) => a + b, 0);
    assert.equal(pillarSum, 81);
    const tierSum = Object.values(sStats.by_evidence_tier).reduce((a, b) => a + b, 0);
    assert.equal(tierSum, 81);
  });

  it('produces verified Merkle proofs identically across SQLite and Memory stores', () => {
    const sProof = sqlite.getMerkleProof('technique', 'p3-seamforge-formal-physical-compiler');
    const mProof = memory.getMerkleProof('technique', 'p3-seamforge-formal-physical-compiler');
    assert.deepEqual(sProof, mProof);
    assert.equal(sProof.verified, true);
    assert.equal(sProof.construction, 'SHA-256-RFC6962-0x00-0x01');
    assert.equal(sProof.seal.pqc_reserved_alg, 'ML-DSA-65');
    assert.equal(sqlite.getMerkleProof('technique', 'missing-id'), null);
  });
});
