---
id: marchenko-pastur-spectral-radar
title: "Marchenko-Pastur Spectral Collapse Radar"
pillar: P5
category: spectral-collapse
era: "2025-2026"
evidence_tier: T3
verdict: scales-up
horizon_regimes:
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - oversight-fidelity
  - loop-safety
symptoms:
  - rms-spread-illusion
  - rank1-groupthink
  - factor-crowding
summary: "Monitors eigenvalue spectra of multi-agent outputs or signal matrices against the Marchenko-Pastur bulk upper edge to detect rank-1 collapse masked by constant RMS spread."
proof_cmd: "node verify.mjs dist/api/v1/manifest.json"
proof_url: "https://github.com/Dicoangelo/darwin-immune-compiler"
observations:
  - claim: "Seed fixture documenting spectral crowding radar checks contrasting effective rank against the Marchenko-Pastur upper edge."
    metric: "Eigenvalue ratio lambda_1 / lambda_+ and effective rank diagnostic"
    source_url: "https://github.com/Dicoangelo/darwin-immune-compiler"
    locator: "README.md, Spectral Radar"
edges:
  requires:
    - ed25519-jcs-merkle-seal
  synergizes_with:
    - context-compaction-livelock-guard
  conflicts_with: []
  evolved_from:
    - ed25519-jcs-merkle-seal
labs:
  - metaventions-ai
tags:
  - seed
  - spectral
  - marchenko-pastur
  - crowding
---

## Problem

Scalar dispersion checks like RMS spread remain flat even while a multi-agent committee or signal ensemble collapses toward a single dominant correlated mode.

## Mechanism

Compute the sample correlation matrix across agent outputs or factors, compare leading eigenvalues to the Marchenko-Pastur bulk edge, and emit provenance-sealed warnings whenever effective rank degrades below threshold.

## Tradeoffs & Failure Boundaries

Requires sufficient sample-to-dimension aspect ratio for clean bulk separation and does not identify benign shared grounding on objectively unique answers.
