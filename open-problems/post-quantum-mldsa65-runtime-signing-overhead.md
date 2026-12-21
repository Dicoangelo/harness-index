---
id: "post-quantum-mldsa65-runtime-signing-overhead"
title: "Post-Quantum ML-DSA-65 Runtime Signing Overhead & Key Custody"
pillar: "P3"
status: "open"
evidence_tier: "T1"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
expired_assumption: "64-byte Ed25519 signatures remain sufficient for multi-decade archival provenance of autonomous agent receipts."
model7_bottleneck: "FIPS 204 ML-DSA-65 eliminates quantum forgery risk but enlarges signatures (~3.3 KB vs 64 B) and public keys, complicating inline WebCrypto verification, compact JSONL logs, and high-frequency per-step signing."
related_techniques:
  - "p3-nist-fips-204-mldsa"
  - "p3-post-quantum-pre-q-day-transition"
  - "p3-ietf-rfc8032-ed25519"
  - "p3-ietf-rfc8785-jcs"
  - "p3-hq-zero-upload-auditor"
symptoms:
  - "symlink-bypass"
proposed_directions:
  - "Adopt hybrid Ed25519 + ML-DSA-65 checkpoint root signing over Merkle batches rather than signing every micro-turn directly."
  - "Benchmark pure-JS/WebCrypto ML-DSA-65 verification latency inside CSP-locked zero-upload browser auditors."
summary: "Standards exist (FIPS 204), yet hybrid runtime migration, compact batching, and zero-dependency browser verification remain open engineering problems."
observations:
  - claim: "NIST FIPS 204 standardizes lattice-based digital signatures including ML-DSA-65 against quantum adversaries."
    metric: "FIPS 204 Final (2024-08-13)"
    source_url: "https://csrc.nist.gov/pubs/fips/204/final"
    locator: "NIST FIPS 204 Standard"
---

## Why Prior Mitigations Expire

Long-lived regulatory and scientific provenance logs face harvest-now-forge-later exposure once cryptographically relevant quantum hardware arrives.

## Falsifiable Milestones

Ship a zero-dependency Node/WebCrypto hybrid Ed25519 + ML-DSA-65 Merkle verifier keeping amortized per-action metadata overhead under 1% of trace bytes.
