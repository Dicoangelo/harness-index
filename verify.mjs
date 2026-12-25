#!/usr/bin/env node
/**
 * Standalone zero-dependency offline verifier for harness-index manifests.
 * Verifies:
 *   1. RFC 8785 JCS canonical payload SHA-256
 *   2. Domain-separated 0x00/0x01 SHA-256 Merkle root (RFC 6962 odd promotion)
 *   3. RFC 8032 Ed25519 signature over canonical signed_payload bytes
 *   4. scope_and_non_leakage.proves_byte_commitment_only === true
 *   5. pqc_reserved_alg === "ML-DSA-65"
 *   6. Sibling artifact SHA-256 hashes (index.jsonl, graph.json, sources.json, openapi.json)
 *   7. Corpus Markdown source file SHA-256 hashes (when present on disk and not --artifacts-only)
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function jcsStringify(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError(`Non-finite number in JCS input: ${value}`);
    return JSON.stringify(value);
  }
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => (item === undefined ? 'null' : jcsStringify(item))).join(',')}]`;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${keys.map((k) => `${JSON.stringify(k)}:${jcsStringify(value[k])}`).join(',')}}`;
  }
  throw new TypeError(`Unsupported type in JCS input: ${typeof value}`);
}

function sha256Bytes(input) {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : Buffer.from(input);
  return crypto.createHash('sha256').update(buf).digest();
}

function sha256Hex(input) {
  return sha256Bytes(input).toString('hex');
}

function sortMerkleEntries(entries) {
  return [...(entries || [])].sort((a, b) => {
    const ka = `${a.kind}:${a.id}`;
    const kb = `${b.kind}:${b.id}`;
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });
}

function computeLeafBytes(entry) {
  const leafPayload = jcsStringify({ id: entry.id, kind: entry.kind, sha256: entry.sha256 });
  return sha256Bytes(Buffer.concat([Buffer.from([0x00]), Buffer.from(leafPayload, 'utf8')]));
}

function computeMerkleRoot(entries) {
  const sorted = sortMerkleEntries(entries);
  if (sorted.length === 0) return sha256Hex(Buffer.from([0x02]));
  let level = sorted.map((entry) => computeLeafBytes(entry));
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      if (i + 1 < level.length) {
        next.push(sha256Bytes(Buffer.concat([Buffer.from([0x01]), level[i], level[i + 1]])));
      } else {
        next.push(level[i]);
      }
    }
    level = next;
  }
  return level[0].toString('hex');
}

export function verifyEntryInclusion(manifestPath, kind, id) {
  const absManifest = path.resolve(manifestPath);
  if (!fs.existsSync(absManifest)) {
    return { valid: false, error: `Not found: ${absManifest}` };
  }
  const manifest = JSON.parse(fs.readFileSync(absManifest, 'utf8'));
  const entries = manifest?.signed_payload?.entries || [];
  const expectedRoot = manifest?.seal?.merkle_root;
  const sorted = sortMerkleEntries(entries);
  const leafIndex = sorted.findIndex((e) => e.kind === kind && e.id === id);
  if (leafIndex === -1) {
    return { valid: false, error: `Entry not found in manifest: ${kind}:${id}` };
  }
  let level = sorted.map((entry) => computeLeafBytes(entry));
  const leafHash = level[leafIndex].toString('hex');
  const proof = [];
  let idx = leafIndex;
  while (level.length > 1) {
    if (idx % 2 === 0) {
      if (idx + 1 < level.length) {
        proof.push({ position: 'right', hash: level[idx + 1].toString('hex') });
      }
    } else {
      proof.push({ position: 'left', hash: level[idx - 1].toString('hex') });
    }
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      if (i + 1 < level.length) {
        next.push(sha256Bytes(Buffer.concat([Buffer.from([0x01]), level[i], level[i + 1]])));
      } else {
        next.push(level[i]);
      }
    }
    level = next;
    idx = Math.floor(idx / 2);
  }
  let cur = computeLeafBytes(sorted[leafIndex]);
  for (const step of proof) {
    const sibling = Buffer.from(step.hash, 'hex');
    cur = step.position === 'left'
      ? sha256Bytes(Buffer.concat([Buffer.from([0x01]), sibling, cur]))
      : sha256Bytes(Buffer.concat([Buffer.from([0x01]), cur, sibling]));
  }
  const computedRoot = cur.toString('hex');
  const sealCheck = verifyManifestFile(absManifest, { artifactsOnly: true });
  return {
    valid: sealCheck.valid && computedRoot === expectedRoot,
    entry: sorted[leafIndex],
    leaf_index: leafIndex,
    tree_size: sorted.length,
    leaf_hash: leafHash,
    proof,
    computed_root: computedRoot,
    expected_root: expectedRoot,
    seal_valid: sealCheck.valid
  };
}

export function verifyManifestFile(manifestPath, { artifactsOnly = false, expectedPubkey = null } = {}) {
  const absManifest = path.resolve(manifestPath);
  const apiDir = path.dirname(absManifest);
  const checks = [];

  if (!fs.existsSync(absManifest)) {
    return { valid: false, checks: [{ name: 'manifest_exists', ok: false, detail: `Not found: ${absManifest}` }] };
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(absManifest, 'utf8'));
  } catch (err) {
    return { valid: false, checks: [{ name: 'manifest_json', ok: false, detail: err.message }] };
  }

  const payload = manifest?.signed_payload;
  const seal = manifest?.seal;
  if (!payload || !seal) {
    return { valid: false, checks: [{ name: 'structure', ok: false, detail: 'Missing signed_payload or seal' }] };
  }

  const canonicalBytes = Buffer.from(jcsStringify(payload), 'utf8');
  const payloadHash = sha256Hex(canonicalBytes);
  checks.push({
    name: 'payload_sha256',
    ok: payloadHash === seal.payload_sha256,
    detail: payloadHash === seal.payload_sha256 ? payloadHash : `expected ${seal.payload_sha256}, got ${payloadHash}`
  });

  const merkle = computeMerkleRoot(payload.entries || []);
  checks.push({
    name: 'merkle_root',
    ok: merkle === seal.merkle_root && merkle === payload.merkle_root,
    detail: merkle === seal.merkle_root ? merkle : `expected ${seal.merkle_root}, got ${merkle}`
  });

  let sigOk = false;
  let keyDetail = '';
  try {
    const spkiDer = Buffer.from(seal.public_key_spki_b64, 'base64');
    const pubKey = crypto.createPublicKey({ key: spkiDer, format: 'der', type: 'spki' });
    const rawPub = spkiDer.subarray(spkiDer.length - 32);
    const rawHex = rawPub.toString('hex');
    if (seal.public_key_raw_hex && seal.public_key_raw_hex !== rawHex) {
      throw new Error('public_key_raw_hex mismatch');
    }
    if (expectedPubkey) {
      const normalizedExpected = expectedPubkey.trim().toLowerCase();
      if (normalizedExpected !== rawHex && expectedPubkey.trim() !== seal.public_key_spki_b64) {
        throw new Error('public key does not match --expected-pubkey');
      }
    }
    sigOk = crypto.verify(null, canonicalBytes, pubKey, Buffer.from(seal.signature_b64, 'base64'));
    keyDetail = sigOk ? `Ed25519 key_id=${sha256Hex(rawPub).slice(0, 16)}` : 'signature verification failed';
  } catch (err) {
    sigOk = false;
    keyDetail = err instanceof Error ? err.message : String(err);
  }
  checks.push({ name: 'ed25519_signature', ok: sigOk, detail: keyDetail });

  checks.push({
    name: 'scope_and_non_leakage',
    ok: seal.scope_and_non_leakage?.proves_byte_commitment_only === true,
    detail: `proves_byte_commitment_only=${seal.scope_and_non_leakage?.proves_byte_commitment_only}`
  });

  checks.push({
    name: 'pqc_reserved_alg',
    ok: seal.pqc_reserved_alg === 'ML-DSA-65',
    detail: String(seal.pqc_reserved_alg)
  });

  for (const [filename, expectedHash] of Object.entries(payload.artifact_sha256 || {})) {
    const filePath = path.join(apiDir, filename);
    if (!fs.existsSync(filePath)) {
      checks.push({ name: `artifact:${filename}`, ok: false, detail: `missing sibling artifact ${filePath}` });
      continue;
    }
    const actualHash = sha256Hex(fs.readFileSync(filePath));
    checks.push({
      name: `artifact:${filename}`,
      ok: actualHash === expectedHash,
      detail: actualHash === expectedHash ? actualHash.slice(0, 16) : `expected ${expectedHash.slice(0, 16)}, got ${actualHash.slice(0, 16)}`
    });
  }

  if (!artifactsOnly) {
    const inferredRoot = path.resolve(apiDir, '..', '..', '..');
    const hasSources = fs.existsSync(path.join(inferredRoot, 'taxonomy.yaml'));
    if (hasSources) {
      let mismatched = 0;
      let checked = 0;
      for (const entry of payload.entries || []) {
        const srcPath = path.join(inferredRoot, entry.path);
        checked += 1;
        if (!fs.existsSync(srcPath)) {
          mismatched += 1;
          checks.push({ name: `source:${entry.path}`, ok: false, detail: 'missing source file' });
          continue;
        }
        const normalized = fs.readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        const actualHash = sha256Hex(normalized);
        if (actualHash !== entry.sha256) {
          mismatched += 1;
          checks.push({
            name: `source:${entry.path}`,
            ok: false,
            detail: `tampered (expected ${entry.sha256.slice(0, 16)}, got ${actualHash.slice(0, 16)})`
          });
        }
      }
      if (mismatched === 0) {
        checks.push({ name: 'corpus_source_files', ok: true, detail: `${checked}/${checked} source hashes verified` });
      }
    }
  }

  return {
    valid: checks.every((c) => c.ok),
    manifest_path: absManifest,
    version: payload.version,
    merkle_root: merkle,
    checks
  };
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const args = process.argv.slice(2);
  let manifestPath = 'dist/api/v1/manifest.json';
  let artifactsOnly = false;
  let expectedPubkey = null;
  let merkleTarget = null;

  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === '--artifacts-only') {
      artifactsOnly = true;
    } else if (a === '--expected-pubkey' && args[i + 1]) {
      expectedPubkey = args[i + 1];
      i += 1;
    } else if (a === '--merkle-proof' && args[i + 1]) {
      merkleTarget = args[i + 1];
      i += 1;
    } else if (!a.startsWith('-')) {
      manifestPath = a;
    }
  }

  if (merkleTarget) {
    const sep = merkleTarget.indexOf(':');
    if (sep === -1) {
      console.error('MERKLE PROOF FAILED: expected --merkle-proof <kind>:<id> (e.g. technique:p1-meta-vengine-mlock-lease)');
      process.exit(1);
    }
    const kind = merkleTarget.slice(0, sep);
    const id = merkleTarget.slice(sep + 1);
    const proofRes = verifyEntryInclusion(manifestPath, kind, id);
    if (proofRes.valid) {
      console.log(`VERIFIED MERKLE INCLUSION: ${kind}:${id} leaf=${proofRes.leaf_index}/${proofRes.tree_size} steps=${proofRes.proof.length} root=${proofRes.computed_root}`);
      process.exit(0);
    }
    console.error(`MERKLE PROOF FAILED: ${proofRes.error || 'root or seal mismatch'}`);
    process.exit(1);
  }

  const result = verifyManifestFile(manifestPath, { artifactsOnly, expectedPubkey });
  if (result.valid) {
    console.log(`VERIFIED INDEX SEAL: v${result.version} merkle=${result.merkle_root} checks=${result.checks.length}/${result.checks.length}`);
    process.exit(0);
  }
  console.error('SEAL VERIFICATION FAILED:');
  for (const c of result.checks) {
    if (!c.ok) console.error(`  [FAIL] ${c.name}: ${c.detail}`);
  }
  process.exit(1);
}
