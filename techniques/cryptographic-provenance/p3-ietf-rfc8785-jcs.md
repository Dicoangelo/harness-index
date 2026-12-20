---
id: p3-ietf-rfc8785-jcs
title: "RFC 8785: JSON Canonicalization Scheme (JCS)"
pillar: P3
category: cryptographic-provenance
era: "2020-06"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - single-turn
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - invariant-retention
symptoms:
  - symlink-bypass
summary: "Defines deterministic byte-level JSON Canonicalization Scheme (sorted keys, ECMAScript number formatting, minimal escaping) so signed agent leases, receipts, and tool payloads hash identically across runtimes."
proof_cmd: "curl -fsSL https://github.com/Dicoangelo/meta-vengine/releases/download/mlock-lease-v0.3.0/universal_lossless_bundle.json -o /tmp/bundle.json && curl -fsSL https://github.com/Dicoangelo/meta-vengine/releases/download/mlock-lease-v0.3.0/verify.mjs -o /tmp/verify.mjs && node /tmp/verify.mjs /tmp/bundle.json"
proof_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.0"
observations:
  - claim: "RFC 8785 mandates deterministic JSON serialization via UTF-16 key ordering, exact ECMAScript number formatting, and minimal escaping."
    metric: "Byte-identical hash preimages across JavaScript, Python, Rust, and Go verifiers"
    source_url: "https://datatracker.ietf.org/doc/html/rfc8785"
    locator: "IETF Datatracker RFC 8785"
  - claim: "Used directly in mlock-lease-v0.3.0 signed bundles verified offline with zero-dependency verify.mjs."
    metric: "6 SHA256-checksummed release assets verifiable offline"
    source_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.0"
    locator: "Release tag mlock-lease-v0.3.0"
edges:
  requires: []
  synergizes_with:
    - p3-ietf-rfc8032-ed25519
    - p3-nist-fips-204-mldsa
    - p1-meta-vengine-mlock-lease
    - p3-agents-tamper-own-traces
  conflicts_with: []
  evolved_from: []
labs: []
tags:
  - jcs
  - rfc8785
  - canonical-json
  - hashing
  - standard
---

## Mechanism

Standard JSON permits arbitrary whitespace, key ordering, escaping, and numeric notation (1 vs 1.0), causing identical semantic objects to produce conflicting SHA-256 digests across languages. JCS enforces strict recursive lexicographic sorting of object property names by UTF-16 code units, removes insignificant whitespace, preserves Unicode directly, and formats IEEE-754 numbers per ECMAScript serialization rules prior to hashing or signing.

## Model-7 Operational Implications

Required plumbing beneath every Model-7 tool-call signature, compaction lease, and cross-vendor BFT receipt. Without JCS, harmless re-serialization through a Python or Go proxy silently invalidates Ed25519 signatures or enables hash-confusion bugs.

## Failure Modes & Gotchas

Integers outside IEEE-754 safe precision (2^53 - 1) risk silent rounding across parsers unless encoded as decimal strings. Duplicate object keys and non-finite numbers (NaN, Infinity) must be rejected before canonicalization to prevent parser-differential attacks.
