import crypto from 'node:crypto';
import fs from 'node:fs';

/**
 * RFC 8785 JSON Canonicalization Scheme (JCS) serializer.
 * Sorts object keys by UTF-16 code units, omits undefined properties,
 * and rejects non-finite numbers.
 */
export function jcsStringify(value) {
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
    const entries = keys.map((k) => `${JSON.stringify(k)}:${jcsStringify(value[k])}`);
    return `{${entries.join(',')}}`;
  }
  throw new TypeError(`Unsupported type in JCS input: ${typeof value}`);
}

export function sha256Hex(input) {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : Buffer.from(input);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function sha256Bytes(input) {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : Buffer.from(input);
  return crypto.createHash('sha256').update(buf).digest();
}

/**
 * Domain-separated SHA-256 Merkle root (RFC 6962 construction):
 * - Leaf:     SHA-256(0x00 || UTF-8(jcsStringify({ kind, id, sha256 })))
 * - Internal: SHA-256(0x01 || left || right)
 * - Odd tail node promoted unchanged to the next level.
 * - Empty:    SHA-256(0x02)
 */
export function computeMerkleRoot(entries) {
  const sorted = [...entries].sort((a, b) => {
    const ka = `${a.kind}:${a.id}`;
    const kb = `${b.kind}:${b.id}`;
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });

  if (sorted.length === 0) {
    return sha256Hex(Buffer.from([0x02]));
  }

  let level = sorted.map((entry) => {
    const leafPayload = jcsStringify({
      id: entry.id,
      kind: entry.kind,
      sha256: entry.sha256
    });
    return sha256Bytes(Buffer.concat([Buffer.from([0x00]), Buffer.from(leafPayload, 'utf8')]));
  });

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

const ED25519_PKCS8_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');

function loadSigningKeyPair() {
  const envKey = process.env.HARNESS_INDEX_ED25519_PRIVATE_KEY;
  const envKeyFile = process.env.HARNESS_INDEX_ED25519_KEY_FILE;
  const rawMaterial = envKey || (envKeyFile ? fs.readFileSync(envKeyFile, 'utf8').trim() : '');

  if (rawMaterial) {
    let privateKey;
    if (rawMaterial.includes('BEGIN PRIVATE KEY')) {
      privateKey = crypto.createPrivateKey(rawMaterial);
    } else {
      const seed = Buffer.from(rawMaterial, 'base64');
      if (seed.length !== 32) {
        throw new Error('HARNESS_INDEX_ED25519_PRIVATE_KEY must be PKCS8 PEM or base64-encoded 32-byte Ed25519 seed');
      }
      const pkcs8 = Buffer.concat([ED25519_PKCS8_PREFIX, seed]);
      privateKey = crypto.createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
    }
    const publicKey = crypto.createPublicKey(privateKey);
    return { privateKey, publicKey, keyMode: 'env-key' };
  }

  const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
  return { privateKey, publicKey, keyMode: 'ephemeral-build-key' };
}

export function signManifest(signedPayload) {
  const { privateKey, publicKey, keyMode } = loadSigningKeyPair();
  const canonical = jcsStringify(signedPayload);
  const canonicalBytes = Buffer.from(canonical, 'utf8');
  const signature = crypto.sign(null, canonicalBytes, privateKey);
  const spkiDer = publicKey.export({ format: 'der', type: 'spki' });
  const rawPub = spkiDer.subarray(spkiDer.length - 32);

  return {
    signed_payload: signedPayload,
    seal: {
      algorithm: 'Ed25519',
      pqc_reserved_alg: 'ML-DSA-65',
      canonicalization: 'RFC-8785-JCS',
      merkle_construction: 'SHA-256-RFC6962-0x00-0x01',
      key_mode: keyMode,
      key_id: sha256Hex(rawPub).slice(0, 16),
      public_key_spki_b64: spkiDer.toString('base64'),
      public_key_raw_hex: rawPub.toString('hex'),
      merkle_root: signedPayload.merkle_root,
      payload_sha256: sha256Hex(canonicalBytes),
      signature_b64: signature.toString('base64'),
      scope_and_non_leakage: {
        proves_byte_commitment_only: true,
        excludes_truth_claim: true,
        excludes_external_source_uptime: true
      }
    }
  };
}

export function verifyManifestSeal(manifest) {
  const checks = [];
  if (!manifest || !manifest.signed_payload || !manifest.seal) {
    return { valid: false, checks: [{ name: 'structure', ok: false, detail: 'Missing signed_payload or seal' }] };
  }
  const { signed_payload: payload, seal } = manifest;
  const canonical = jcsStringify(payload);
  const canonicalBytes = Buffer.from(canonical, 'utf8');

  const computedPayloadHash = sha256Hex(canonicalBytes);
  const payloadHashOk = computedPayloadHash === seal.payload_sha256;
  checks.push({
    name: 'payload_sha256',
    ok: payloadHashOk,
    detail: payloadHashOk ? computedPayloadHash : `expected ${seal.payload_sha256}, got ${computedPayloadHash}`
  });

  const computedMerkle = computeMerkleRoot(payload.entries || []);
  const merkleOk = computedMerkle === seal.merkle_root && computedMerkle === payload.merkle_root;
  checks.push({
    name: 'merkle_root',
    ok: merkleOk,
    detail: merkleOk ? computedMerkle : `expected ${seal.merkle_root}, got ${computedMerkle}`
  });

  let sigOk = false;
  let sigDetail = '';
  try {
    const spkiDer = Buffer.from(seal.public_key_spki_b64, 'base64');
    const pubKey = crypto.createPublicKey({ key: spkiDer, format: 'der', type: 'spki' });
    const rawPub = spkiDer.subarray(spkiDer.length - 32);
    if (seal.public_key_raw_hex && rawPub.toString('hex') !== seal.public_key_raw_hex) {
      throw new Error('public_key_raw_hex does not match SPKI key bytes');
    }
    const sigBytes = Buffer.from(seal.signature_b64, 'base64');
    sigOk = crypto.verify(null, canonicalBytes, pubKey, sigBytes);
    sigDetail = sigOk ? `Ed25519 key_id=${sha256Hex(rawPub).slice(0, 16)}` : 'Ed25519 signature verification returned false';
  } catch (err) {
    sigOk = false;
    sigDetail = err instanceof Error ? err.message : String(err);
  }
  checks.push({ name: 'ed25519_signature', ok: sigOk, detail: sigDetail });

  const nonLeakageOk = Boolean(seal.scope_and_non_leakage && seal.scope_and_non_leakage.proves_byte_commitment_only === true);
  checks.push({
    name: 'scope_and_non_leakage',
    ok: nonLeakageOk,
    detail: nonLeakageOk ? 'proves_byte_commitment_only=true' : 'Missing proves_byte_commitment_only=true'
  });

  const pqcOk = seal.pqc_reserved_alg === 'ML-DSA-65';
  checks.push({
    name: 'pqc_reserved_alg',
    ok: pqcOk,
    detail: pqcOk ? 'ML-DSA-65' : `unexpected ${seal.pqc_reserved_alg}`
  });

  return {
    valid: checks.every((c) => c.ok),
    algorithm: seal.algorithm,
    pqc_reserved_alg: seal.pqc_reserved_alg,
    merkle_root: computedMerkle,
    payload_sha256: computedPayloadHash,
    key_id: seal.key_id,
    checks
  };
}
