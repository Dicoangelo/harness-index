---
id: "p4-epistemic-sybil-resistance"
title: "Epistemic Sybil Resistance (Ancestry-Weighted Consensus)"
pillar: "P4"
category: "collusion-defenses"
era: "2026-09"
evidence_tier: "T2"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "multi-agent-swarm"
  - "multi-day-autonomous"
optimizes:
  - "oversight-fidelity"
  - "invariant-retention"
  - "token-efficiency"
symptoms:
  - "rank1-groupthink"
  - "factor-crowding"
summary: "Formalizes epistemic Sybil inflation where spawning multiple agents over one shared root multiplies report headcount without multiplying evidence, collapsing posterior calibration unless aggregators track evidential ancestry."
observations:
  - claim: "Across 20,000+ controlled LLM-agent calls, scaling report multiplicity from 1 to 32 on a single evidence root collapses naive posterior coverage sharply while scaling true roots closes the gap."
    metric: "Coverage drops 0.940 to 0.263 (1->32 copies, 1 root); correlated error gamma_cal = 0.719"
    source_url: "https://arxiv.org/abs/2609.01873"
    locator: "Abstract & epistemic independence framing"
  - claim: "Representation-space deduplication responds to surface phrasing rather than true source lineage."
    metric: "Surface similarity shifts cluster count 1.425 [1.363, 1.485] vs 0.040 [-0.045, 0.120] for 4x ancestry shift"
    source_url: "https://arxiv.org/abs/2609.01873"
    locator: "Abstract"
edges:
  requires: []
  synergizes_with:
    - "p5-roy-vetterli-effective-rank"
    - "p5-darwin-immune-v050"
    - "p4-elg-intent-lineage"
    - "p1-proxiima-fapg-memory"
  conflicts_with: []
  evolved_from:
    - "p4-mast-failure-taxonomy"
labs:
  - "independent-researchers"
tags:
  - "epistemic-sybil"
  - "ancestry-tracking"
  - "correlated-error"
  - "consensus"
---

## Problem

Multi-agent orchestration routinely treats N agreeing agent reports as N independent confirmations. When agents descend from the same document, search index, or shared base-model extraction bias, conditional mutual information vanishes (`I(Theta; Z | R) = 0`) and majority voting produces dangerously overconfident posteriors.

## Mechanism

Replace headcount voting and embedding deduplication with evidential-ancestry accounting:

1. Attach immutable source-root hashes (retrieved URLs, primary snapshots, tool-call IDs) to every agent claim before aggregation.
2. Estimate out-of-sample extraction correlation (`gamma_cal`) for each model family so replicate reads of the same root saturate toward a bounded ceiling.
3. Combine ancestry graphs with spectral effective-rank diagnostics so cross-model echo clusters never masquerade as independent evidence.

## Tradeoffs & Failure Boundaries

No report-only aggregator can distinguish replication from independent corroboration when ancestry metadata is stripped. Preserving root-lineage tags costs negligible storage yet requires every tool adapter to emit verifiable source IDs before synthesis.
