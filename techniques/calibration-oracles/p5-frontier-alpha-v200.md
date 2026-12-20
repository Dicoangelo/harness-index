---
id: "p5-frontier-alpha-v200"
title: "Frontier Alpha v2.0.0: CVRF, Dead-Salmon BH-FDR & ForensicSeal"
pillar: "P5"
category: "calibration-oracles"
era: "2026-12"
evidence_tier: "T2"
verdict: "scales-up"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "audit-verifiability"
  - "oversight-fidelity"
  - "invariant-retention"
symptoms:
  - "factor-crowding"
  - "circular-eval-overfit"
  - "rms-spread-illusion"
summary: "Paper-trading quantitative research harness transferring Model-7 anti-circular evaluation gates (CVRF belief updates, Dead-Salmon BH-FDR, crowding quarantine, Ed25519 ForensicSeal, and BoundaryCore v0.5.0) to 76+ factors."
proof_cmd: "curl -fsSL https://github.com/Dicoangelo/frontier-alpha/releases/tag/v2.0.0 | grep -q 'v2.0.0' && echo VERIFIED_RELEASE_LIVE"
proof_url: "https://github.com/Dicoangelo/frontier-alpha/releases/tag/v2.0.0"
observations:
  - claim: "Integrates 76+ quantitative factors with CVRF belief updates, Dead-Salmon BH-FDR plus crowding quarantine, Ed25519 ForensicSeal receipts, and BoundaryCore v0.5.0 spectral-contagion radar."
    metric: "76+ factors; live paper-trading v2.0.0 release"
    source_url: "https://github.com/Dicoangelo/frontier-alpha/releases/tag/v2.0.0"
    locator: "GitHub Release v2.0.0 (Dicoangelo/frontier-alpha)"
edges:
  requires:
    - "p5-benjamini-hochberg-fdr"
    - "p5-darwin-immune-v050"
    - "p3-ietf-rfc8032-ed25519"
    - "p3-ietf-rfc8785-jcs"
  synergizes_with:
    - "p5-beyond-pooled-auc"
    - "p4-epistemic-sybil-resistance"
    - "p6-researchgravity-harness"
  conflicts_with: []
  evolved_from:
    - "p5-darwin-immune-v050"
labs:
  - "metaventions-ai"
tags:
  - "frontier-alpha"
  - "cvrf"
  - "dead-salmon"
  - "forensic-seal"
---

## Problem

Multi-factor quantitative discovery hits the exact same failure triad as Model-7 agent evaluation: multiple-testing hallucination across dozens of candidate signals, hidden factor crowding disguised as breadth, and post-hoc mutable backtest logs.

## Mechanism

Frontier Alpha `v2.0.0` composes four hard verification gates around its 76+ factor paper-trading engine:

1. CVRF updates maintain explicit belief states across regimes instead of refitting weights blindly on trailing windows.
2. Dead-Salmon BH-FDR compares live candidates against randomized null sweeps and quarantines signals failing multiple-testing bounds.
3. BoundaryCore `v0.5.0` monitors pairwise and subspace crowding (`C_spec`, `eRank`, Rank-per-Dollar) across active factors.
4. Ed25519 ForensicSeal receipts commit canonical RFC 8785 factor reports offline before promotion.

## Tradeoffs & Failure Boundaries

Strict FDR and crowding quarantine intentionally rejects borderline alpha during regime transitions and lowers nominal backtest Sharpe in exchange for lower false-discovery and silent-crowding risk. Paper-trading validation precedes any live capital exposure.
