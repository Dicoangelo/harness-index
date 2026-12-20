---
id: "metaventions-boundarycore-mlock-stack"
title: "Metaventions BoundaryCore v0.5.0 + mlock-lease v0.3.0 Stack"
pillar_focus:
  - "P1"
  - "P3"
  - "P5"
  - "P6"
horizon_regime: "multi-day-autonomous"
evidence_tier: "T2"
lab_id: "metaventions-ai"
repo_url: "https://github.com/Dicoangelo/darwin-immune-compiler/releases/tag/v0.5.0"
summary: "Flagship sovereign runtime combining cryptographic compaction leases, SIGTHRASH v2 livelock detection, RFC 8785 + Ed25519 seals, zero-upload trace auditing, and pure-stdlib Cross-Family Spectral Contagion Radar."
techniques:
  - "p1-meta-vengine-mlock-lease"
  - "p1-self-induced-livelock"
  - "p3-ietf-rfc8785-jcs"
  - "p3-ietf-rfc8032-ed25519"
  - "p3-hq-zero-upload-auditor"
  - "p5-roy-vetterli-effective-rank"
  - "p5-darwin-immune-v050"
  - "p6-horizon-issues-003-009"
tradeoffs:
  - "Pins immutable working-set leases outside summary buffers, reserving fixed context headroom."
  - "Adds deterministic JCS serialization, Ed25519 signing, and SVD spectral checks at checkpoint boundaries."
avoid_symptoms:
  - "silent-livelock"
  - "post-compaction-amnesia"
  - "rms-spread-illusion"
  - "rank1-groupthink"
  - "symlink-bypass"
proof_cmd: "curl -fsSL https://github.com/Dicoangelo/darwin-immune-compiler/releases/download/v0.5.0/spectral_contagion_report.json | python3 -c \"import sys,json; r=json.load(sys.stdin); print(r.get('schema_version'), r.get('content_sha256'))\""
updated: "2026-12-20"
observations:
  - claim: "Combines mlock-lease v0.3.0 offline verification bundles with BoundaryCore v0.5.0 spectral_contagion_report.json and zero-upload CSP auditing."
    metric: "6 checksummed mlock assets + pure-stdlib v0.5.0 radar + CSP connect-src none auditor"
    source_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.0"
    locator: "Release mlock-lease-v0.3.0"
---

## Architecture Notes

1. Wrap every session compaction event in `p1-meta-vengine-mlock-lease` so pinned invariants and failure digests survive summarization and SIGTHRASH v2 trips repeated file-reread loops.
2. Canonicalize checkpoint payloads with RFC 8785 JCS and commit offline Ed25519 signatures outside the agent container.
3. Evaluate `p5-darwin-immune-v050` across multi-model outputs to expose RMS Spread Illusion and prune redundant Rank-per-Dollar spend.
4. Inspect sensitive local JSONL traces exclusively inside `p3-hq-zero-upload-auditor` with CSP network egress locked off.

## Deployment Checklist

- Verify `mlock-lease-v0.3.0` release bundle offline via `verify.mjs`.
- Confirm `content_sha256` on `spectral_contagion_report.json` before promoting fleet changes.
- Verify HTTP response header `connect-src 'none'` on the local trace auditor.
