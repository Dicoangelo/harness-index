---
id: "frontier-alpha-quant-harness"
title: "Frontier Alpha v2.0.0 Anti-Circular Quant Harness"
pillar_focus:
  - "P3"
  - "P4"
  - "P5"
horizon_regime: "multi-day-autonomous"
evidence_tier: "T2"
lab_id: "metaventions-ai"
repo_url: "https://github.com/Dicoangelo/frontier-alpha/releases/tag/v2.0.0"
summary: "Paper-trading quantitative research pipeline combining 76+ factors, CVRF belief updates, Dead-Salmon BH-FDR quarantine, BoundaryCore v0.5.0 spectral crowding radar, and Ed25519 ForensicSeal receipts."
techniques:
  - "p5-frontier-alpha-v200"
  - "p5-benjamini-hochberg-fdr"
  - "p5-roy-vetterli-effective-rank"
  - "p5-darwin-immune-v050"
  - "p5-beyond-pooled-auc"
  - "p4-epistemic-sybil-resistance"
  - "p3-ietf-rfc8032-ed25519"
  - "p3-ietf-rfc8785-jcs"
tradeoffs:
  - "Conservative BH-FDR and crowding quarantine suppress nominal backtest breadth during fast regime shifts."
  - "Paper-trading validation adds calendar wait time before considering live deployment."
avoid_symptoms:
  - "factor-crowding"
  - "circular-eval-overfit"
  - "rms-spread-illusion"
  - "rank1-groupthink"
proof_cmd: "curl -fsSL https://github.com/Dicoangelo/frontier-alpha/releases/tag/v2.0.0 | grep -q 'v2.0.0' && echo VERIFIED_RELEASE_LIVE"
updated: "2026-12-20"
observations:
  - claim: "Integrates 76+ factors with CVRF, Dead-Salmon BH-FDR, crowding quarantine, Ed25519 ForensicSeal, and BoundaryCore v0.5.0 radar."
    metric: "76+ factors; live paper-trading v2.0.0"
    source_url: "https://github.com/Dicoangelo/frontier-alpha/releases/tag/v2.0.0"
    locator: "GitHub Release v2.0.0"
---

## Architecture Notes

Every candidate factor passes randomized null Dead-Salmon testing and BH-FDR (`p5-benjamini-hochberg-fdr`) on strictly temporal, grouped splits (`p5-beyond-pooled-auc`). Surviving factors enter `p5-darwin-immune-v050` subspace crowding checks and ancestry deduplication (`p4-epistemic-sybil-resistance`) before emitting RFC 8785 + Ed25519 ForensicSeal receipts.

## Deployment Checklist

- Run live null-permutation Dead-Salmon sweep on every factor addition.
- Confirm effective rank (`eRank`) stays above crowding floor after adding correlated signals.
- Keep execution locked to paper-trading until sealed out-of-sample windows close.
