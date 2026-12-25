import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { scanHygiene } from '../src/schema.mjs';
import { validateCorpus } from '../src/validate.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function cloneCorpusToTmp() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hi-graph-val-'));
  fs.cpSync(path.join(ROOT_DIR, 'taxonomy.yaml'), path.join(tmp, 'taxonomy.yaml'));
  fs.cpSync(path.join(ROOT_DIR, 'techniques'), path.join(tmp, 'techniques'), { recursive: true });
  fs.cpSync(path.join(ROOT_DIR, 'recipes'), path.join(tmp, 'recipes'), { recursive: true });
  fs.cpSync(path.join(ROOT_DIR, 'playbooks'), path.join(tmp, 'playbooks'), { recursive: true });
  fs.cpSync(path.join(ROOT_DIR, 'open-problems'), path.join(tmp, 'open-problems'), { recursive: true });
  fs.cpSync(path.join(ROOT_DIR, 'labs'), path.join(tmp, 'labs'), { recursive: true });
  return tmp;
}

describe('Validator DAG & semantic invariants', () => {
  it('validates the v0.4.0 corpus with 81 techniques and zero errors', () => {
    const res = validateCorpus(ROOT_DIR);
    assert.equal(res.ok, true, res.errors.join('\n'));
    assert.equal(res.counts.techniques, 81);
    assert.equal(res.counts.edges, 436);
    assert.equal(res.counts.recipes, 10);
    assert.equal(res.counts.playbooks, 11);
    assert.equal(res.counts.open_problems, 12);
    assert.equal(res.counts.labs, 10);
  });

  it('rejects cycles in the requires relation', () => {
    const tmp = cloneCorpusToTmp();
    try {
      // p1-meta-vengine-mlock-lease already requires p3-ietf-rfc8032-ed25519; add reverse edge to form 2-cycle
      const edPath = path.join(tmp, 'techniques', 'cryptographic-provenance', 'p3-ietf-rfc8032-ed25519.md');
      let text = fs.readFileSync(edPath, 'utf8');
      text = text.replace('requires: []', 'requires:\n    - p1-meta-vengine-mlock-lease');
      fs.writeFileSync(edPath, text, 'utf8');

      const res = validateCorpus(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('cycle detected in "requires"')), res.errors.join('\n'));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('rejects cycles in the evolved_from relation', () => {
    const tmp = cloneCorpusToTmp();
    try {
      // p1-pindrop-cryptographic-context-capsules evolves_from p1-meta-vengine-mlock-lease; reverse it
      const mlockPath = path.join(tmp, 'techniques', 'livelock-defenses', 'p1-meta-vengine-mlock-lease.md');
      let text = fs.readFileSync(mlockPath, 'utf8');
      text = text.replace(
        'evolved_from:\n    - p1-memgpt-virtual-context',
        'evolved_from:\n    - p1-memgpt-virtual-context\n    - p1-pindrop-cryptographic-context-capsules'
      );
      fs.writeFileSync(mlockPath, text, 'utf8');

      const res = validateCorpus(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('cycle detected in "evolved_from"')), res.errors.join('\n'));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('rejects contradictory conflicts_with + synergizes_with or requires edges', () => {
    const tmp = cloneCorpusToTmp();
    try {
      const target = path.join(tmp, 'techniques', 'context-compaction', 'p1-pindrop-cryptographic-context-capsules.md');
      let text = fs.readFileSync(target, 'utf8');
      text = text.replace(
        'conflicts_with: []',
        'conflicts_with:\n    - p3-ietf-rfc8032-ed25519\n    - p1-meta-vengine-mlock-lease'
      );
      fs.writeFileSync(target, text, 'utf8');

      const res = validateCorpus(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('contradictory "requires" and "conflicts_with"')));
      assert.ok(res.errors.some((e) => e.includes('contradictory "synergizes_with" and "conflicts_with"')));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('rejects recipes with missing prerequisites or internal conflicts', () => {
    const tmp = cloneCorpusToTmp();
    try {
      const recipePath = path.join(tmp, 'recipes', 'metaventions-boundarycore-mlock-stack.md');
      let text = fs.readFileSync(recipePath, 'utf8');
      // Remove p3-ietf-rfc8032-ed25519 which is required by p1-meta-vengine-mlock-lease
      text = text.replace(/^\s*-\s*"?p3-ietf-rfc8032-ed25519"?\n/m, '');
      fs.writeFileSync(recipePath, text, 'utf8');

      const res = validateCorpus(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('requires missing prerequisite "p3-ietf-rfc8032-ed25519"')));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('rejects malformed aliases and tags fields', () => {
    const tmp = cloneCorpusToTmp();
    try {
      const target = path.join(tmp, 'techniques', 'context-compaction', 'p1-pindrop-cryptographic-context-capsules.md');
      let text = fs.readFileSync(target, 'utf8');
      text = text.replace(
        'aliases:\n  - pindrop\n  - context-capsules\n  - precompact-firewall',
        'aliases: "not-an-array"'
      );
      fs.writeFileSync(target, text, 'utf8');

      const res = validateCorpus(tmp);
      assert.equal(res.ok, false);
      assert.ok(res.errors.some((e) => e.includes('.aliases: must be an array')));
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('scans all source, workflow, metadata, and web files cleanly for banned hygiene patterns', () => {
    const files = [
      'package.json',
      'taxonomy.yaml',
      'CITATION.cff',
      '.zenodo.json',
      'README.md',
      'verify.mjs',
      'vercel.json',
      'api/index.mjs',
      'src/api.mjs',
      'src/build.mjs',
      'src/cli.mjs',
      'src/crypto.mjs',
      'src/mcp.mjs',
      'src/openapi.mjs',
      'src/parser.mjs',
      'src/schema.mjs',
      'src/server.mjs',
      'src/store.mjs',
      'src/validate.mjs',
      'src/verify-sources.mjs',
      'src/yaml.mjs',
      'web/index.html',
      'web/styles.css',
      'web/app.js',
      '.github/workflows/ci.yml',
      '.github/workflows/verify-sources.yml'
    ];
    for (const rel of files) {
      const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      assert.deepEqual(scanHygiene(content, rel), [], `Hygiene violation in ${rel}`);
    }
  });

  it('catches en-dash and retracted tokens via scanHygiene', () => {
    assert.ok(scanHygiene('range 1\u20132', 'test').some((e) => e.includes('en-dash')));
    assert.ok(scanHygiene('range 1\u20142', 'test').some((e) => e.includes('em-dash')));
    assert.ok(scanHygiene(`gen-lang-client-123456`, 'test').some((e) => e.includes('raw-gcp-project-id')));
  });
});
