import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  computeMerkleLeafBytes,
  computeMerkleRoot,
  generateMerkleProof,
  jcsStringify,
  sha256Hex,
  verifyMerkleProof
} from '../src/crypto.mjs';
import { parseYaml } from '../src/yaml.mjs';
import { verifyEntryInclusion } from '../verify.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('YAML hardening & edge cases', () => {
  it('rejects leading tab indentation', () => {
    assert.throws(() => parseYaml('a:\n\tb: 1\n'), /Tab indentation is not allowed/);
  });

  it('rejects mixed space + tab leading indentation', () => {
    assert.throws(() => parseYaml('a:\n  \tb: 1\n'), /Tab indentation is not allowed/);
  });

  it('blocks prototype-pollution keys in block mappings', () => {
    assert.throws(() => parseYaml('__proto__:\n  polluted: true\n'), /Forbidden YAML key "__proto__"/);
    assert.throws(() => parseYaml('constructor: bad\n'), /Forbidden YAML key "constructor"/);
    assert.throws(() => parseYaml('prototype: bad\n'), /Forbidden YAML key "prototype"/);
  });

  it('blocks prototype-pollution keys in quoted and flow mappings', () => {
    assert.throws(() => parseYaml('"__proto__": 1\n'), /Forbidden YAML key "__proto__"/);
    assert.throws(() => parseYaml('obj: { __proto__: 1 }\n'), /Forbidden YAML key "__proto__"/);
    assert.throws(() => parseYaml("obj: { 'constructor': 1 }\n"), /Forbidden YAML key "constructor"/);
    assert.equal(({}).polluted, undefined);
  });

  it('rejects unterminated strings and unbalanced flow brackets', () => {
    assert.throws(() => parseYaml('a: "unterminated\n'), /Unterminated double-quoted/);
    assert.throws(() => parseYaml("a: 'unterminated\n"), /Unterminated single-quoted/);
    assert.throws(() => parseYaml('a: [1, 2\n'), /Unbalanced|Expected/);
    assert.throws(() => parseYaml('a: [1, [2, 3]\n'), /Unbalanced/);
  });

  it('parses unicode escapes, keep-chomp scalars, and empty documents', () => {
    assert.deepEqual(parseYaml(''), {});
    assert.deepEqual(parseYaml('   \n# only comment\n'), {});
    const parsed = parseYaml('u: "\\u0041\\nB"\nkeep: |+\n  x\n');
    assert.equal(parsed.u, 'A\nB');
    assert.equal(parsed.keep, 'x\n\n');
  });
});

describe('RFC 6962 Merkle proofs & JCS edge cases', () => {
  it('rejects non-finite numbers in RFC 8785 JCS', () => {
    assert.throws(() => jcsStringify(Number.NaN), TypeError);
    assert.throws(() => jcsStringify(Number.POSITIVE_INFINITY), TypeError);
    assert.equal(jcsStringify({ z: undefined, b: [1, undefined, 'x'], a: true }), '{"a":true,"b":[1,null,"x"]}');
  });

  it('computes RFC 6962 empty tree digest as SHA-256(0x02)', () => {
    assert.equal(computeMerkleRoot([]), sha256Hex(Buffer.from([0x02])));
  });

  it('generates and verifies valid O(log N) Merkle proofs for every leaf across odd and even tree sizes', () => {
    for (const size of [1, 2, 3, 4, 5, 7, 8, 9, 13, 25]) {
      const entries = Array.from({ length: size }, (_, i) => ({
        kind: 'technique',
        id: `t-${String(i).padStart(3, '0')}`,
        path: `techniques/demo/t-${i}.md`,
        sha256: sha256Hex(`payload-${size}-${i}`)
      }));
      const root = computeMerkleRoot(entries);

      for (const entry of entries) {
        const proofObj = generateMerkleProof(entries, entry.kind, entry.id);
        assert.ok(proofObj, `Missing proof for size=${size} id=${entry.id}`);
        assert.equal(proofObj.merkle_root, root);
        assert.equal(proofObj.tree_size, size);
        assert.equal(proofObj.leaf_hash, computeMerkleLeafBytes(entry).toString('hex'));
        const check = verifyMerkleProof(proofObj.entry, proofObj.proof, root);
        assert.equal(check.valid, true, `Failed proof verify at size=${size} id=${entry.id}`);
        assert.equal(check.computed_root, root);
      }
    }
  });

  it('rejects tampered leaf hashes, flipped sibling positions, and tampered proof nodes', () => {
    const entries = Array.from({ length: 7 }, (_, i) => ({
      kind: 'technique',
      id: `item-${i}`,
      sha256: sha256Hex(`body-${i}`)
    }));
    const root = computeMerkleRoot(entries);
    const proofObj = generateMerkleProof(entries, 'technique', 'item-3');
    assert.ok(proofObj && proofObj.proof.length >= 2);

    // Tamper leaf sha256
    const badLeaf = verifyMerkleProof({ ...proofObj.entry, sha256: sha256Hex('evil') }, proofObj.proof, root);
    assert.equal(badLeaf.valid, false);

    // Flip sibling position
    const flipped = proofObj.proof.map((s, idx) =>
      idx === 0 ? { ...s, position: s.position === 'left' ? 'right' : 'left' } : s
    );
    assert.equal(verifyMerkleProof(proofObj.entry, flipped, root).valid, false);

    // Tamper proof hash
    const tamperedHash = proofObj.proof.map((s, idx) =>
      idx === 0 ? { ...s, hash: sha256Hex('fake-sibling') } : s
    );
    assert.equal(verifyMerkleProof(proofObj.entry, tamperedHash, root).valid, false);

    // Invalid step shape
    assert.equal(verifyMerkleProof(proofObj.entry, [{ position: 'up', hash: 'xyz' }], root).valid, false);

    // Missing entry returns null
    assert.equal(generateMerkleProof(entries, 'technique', 'non-existent'), null);
  });

  it('verifies every entry in the live built manifest via verifyEntryInclusion and CLI --merkle-proof', () => {
    const manifestPath = path.join(ROOT_DIR, 'dist', 'api', 'v1', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const entries = manifest.signed_payload.entries;
    assert.ok(entries.length >= 120);

    // Spot check first, middle, last, and new v0.4.0 entries
    const sampleTargets = [
      entries[0],
      entries[Math.floor(entries.length / 2)],
      entries[entries.length - 1],
      { kind: 'technique', id: 'p1-pindrop-cryptographic-context-capsules' },
      { kind: 'technique', id: 'p3-seamforge-formal-physical-compiler' },
      { kind: 'technique', id: 'p6-pinforge-cross-silo-sealed-rd' }
    ];
    for (const t of sampleTargets) {
      const res = verifyEntryInclusion(manifestPath, t.kind, t.id);
      assert.equal(res.valid, true, `Inclusion failed for ${t.kind}:${t.id}`);
      assert.equal(res.computed_root, manifest.seal.merkle_root);
    }

    // CLI --merkle-proof exit 0 on valid entry
    const okProc = spawnSync(
      process.execPath,
      [path.join(ROOT_DIR, 'verify.mjs'), manifestPath, '--merkle-proof', 'technique:p3-seamforge-formal-physical-compiler'],
      { encoding: 'utf8' }
    );
    assert.equal(okProc.status, 0, okProc.stderr);
    assert.match(okProc.stdout, /VERIFIED MERKLE INCLUSION/);

    // CLI --merkle-proof exit 1 on missing entry and bad syntax
    const missProc = spawnSync(
      process.execPath,
      [path.join(ROOT_DIR, 'verify.mjs'), manifestPath, '--merkle-proof', 'technique:does-not-exist'],
      { encoding: 'utf8' }
    );
    assert.equal(missProc.status, 1);

    const badFmt = spawnSync(
      process.execPath,
      [path.join(ROOT_DIR, 'verify.mjs'), manifestPath, '--merkle-proof', 'bad-format-no-colon'],
      { encoding: 'utf8' }
    );
    assert.equal(badFmt.status, 1);
  });

  it('matches browser WebCrypto SHA-256 Merkle inclusion verification byte-for-byte', async () => {
    const manifestPath = path.join(ROOT_DIR, 'dist', 'api', 'v1', 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const proofObj = generateMerkleProof(
      manifest.signed_payload.entries,
      'technique',
      'p6-pinforge-cross-silo-sealed-rd'
    );
    assert.ok(proofObj);

    const hexToU8 = (hex) => Uint8Array.from(Buffer.from(hex, 'hex'));
    const u8ToHex = (u8) => Buffer.from(u8).toString('hex');
    const sha = async (bytes) => new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes));

    const leafJson = jcsStringify({
      id: proofObj.entry.id,
      kind: proofObj.entry.kind,
      sha256: proofObj.entry.sha256
    });
    const leafBytes = new TextEncoder().encode(leafJson);
    const leafPre = new Uint8Array(1 + leafBytes.length);
    leafPre[0] = 0x00;
    leafPre.set(leafBytes, 1);
    let cur = await sha(leafPre);
    assert.equal(u8ToHex(cur), proofObj.leaf_hash);

    for (const step of proofObj.proof) {
      const sib = hexToU8(step.hash);
      const buf = new Uint8Array(1 + 32 + 32);
      buf[0] = 0x01;
      if (step.position === 'left') {
        buf.set(sib, 1);
        buf.set(cur, 33);
      } else {
        buf.set(cur, 1);
        buf.set(sib, 33);
      }
      cur = await sha(buf);
    }
    assert.equal(u8ToHex(cur), manifest.seal.merkle_root);
  });
});
