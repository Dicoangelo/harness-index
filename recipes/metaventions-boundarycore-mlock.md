---
id: metaventions-boundarycore-mlock
title: "Metaventions BoundaryCore + mlock-lease"
pillar_focus:
  - P1
  - P3
  - P5
horizon_regime: multi-day-autonomous
evidence_tier: T3
lab_id: metaventions-ai
repo_url: "https://github.com/Dicoangelo/darwin-immune-compiler"
summary: "Seed reference stack combining bounded compaction livelock guards, RFC 8785 + Ed25519 Merkle seals, and Marchenko-Pastur spectral crowding checks."
techniques:
  - context-compaction-livelock-guard
  - ed25519-jcs-merkle-seal
  - marchenko-pastur-spectral-radar
tradeoffs:
  - "Adds deterministic canonicalization and spectral matrix computation at checkpoint boundaries."
  - "Reserves fixed context budget for pinned invariant leases instead of compressing all history."
avoid_symptoms:
  - silent-livelock
  - rms-spread-illusion
  - rank1-groupthink
  - intent-lineage-drift
proof_cmd: "node verify.mjs dist/api/v1/manifest.json"
updated: "2026-12-20"
observations:
  - claim: "Combines invariant lease guards, Ed25519 provenance seals, and spectral collapse checks as the seed reference stack."
    metric: "3 composed seed techniques, zero unresolved graph conflicts"
    source_url: "https://github.com/Dicoangelo/darwin-immune-compiler"
    locator: "README.md, Overview"
---

## Architecture Notes

Run `context-compaction-livelock-guard` on every compaction boundary, emit `ed25519-jcs-merkle-seal` commitments for every manifest and receipt, and evaluate `marchenko-pastur-spectral-radar` on multi-agent or factor matrices before promoting outputs.

## Deployment Checklist

1. Verify manifest seal offline with `node verify.mjs dist/api/v1/manifest.json`.
2. Confirm `check-stack` reports `clean` with zero missing prerequisites or conflicts.
