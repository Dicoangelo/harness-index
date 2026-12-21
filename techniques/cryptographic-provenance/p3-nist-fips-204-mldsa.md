---
id: p3-nist-fips-204-mldsa
title: "FIPS 204: Module-Lattice-Based Digital Signature Standard (ML-DSA)"
pillar: P3
category: cryptographic-provenance
era: "2024-08"
evidence_tier: T1
verdict: scales-up
horizon_regimes:
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - invariant-retention
symptoms:
  - symlink-bypass
summary: "Standardizes post-quantum Module-Lattice-Based Digital Signatures (ML-DSA, including ML-DSA-65) to future-proof long-lived Model-7 provenance receipts and governance ledgers against quantum adversaries."
observations:
  - claim: "NIST FIPS 204 finalizes post-quantum lattice-based digital signature parameter sets including ML-DSA-65."
    metric: "FIPS 204 Final (published 2024-08-13)"
    source_url: "https://csrc.nist.gov/pubs/fips/204/final"
    locator: "NIST CSRC FIPS 204 Final"
edges:
  requires: []
  synergizes_with:
    - p3-ietf-rfc8785-jcs
    - p3-ietf-rfc8032-ed25519
    - p3-agents-tamper-own-traces
    - p3-hq-zero-upload-auditor
    - p3-post-quantum-pre-q-day-transition
  conflicts_with: []
  evolved_from:
    - p3-ietf-rfc8032-ed25519
labs: []
tags:
  - fips-204
  - ml-dsa-65
  - post-quantum
  - pqc
  - standard
---

## Mechanism

ML-DSA relies on the hardness of Module Learning With Errors (MLWE) and Module Short Integer Solution (MSIS) lattice problems rather than elliptic-curve discrete logarithms. Envelopes reserve an explicit hybrid algorithm tag (such as pqc_reserved_alg: ML-DSA-65) alongside classical Ed25519 so manifests can migrate to dual-signing without breaking canonical verification schemas.

## Model-7 Operational Implications

Any Model-7 governance archive, safety certificate, or regulatory compliance receipt expected to remain non-repudiable across multi-year retention windows should adopt FIPS 204-compatible envelopes today to block harvest-now-forge-later threats.

## Failure Modes & Gotchas

ML-DSA signatures and public keys are substantially larger than Ed25519 (kilobytes versus 64/32 bytes), increasing per-event log bandwidth and handshake overhead on high-frequency tool-call buses. Hybrid signing until ML-DSA libraries mature adds implementation surface and dual-verification complexity.
