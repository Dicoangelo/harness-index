---
id: "p5-shumailov-model-collapse-nature"
title: "Recursive Synthetic-Data Model Collapse Bound"
pillar: "P5"
category: "spectral-collapse"
era: "2024-07"
evidence_tier: "T1"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "invariant-retention"
  - "oversight-fidelity"
symptoms:
  - "rank1-groupthink"
  - "circular-eval-overfit"
summary: "Demonstrates that recursively training or updating models on self-generated outputs irreversibly truncates distribution tails and collapses diversity toward dominant modes."
observations:
  - claim: "Recursive generative training causes progressive loss of tail variance and eventual collapse onto narrow degenerate distributions unless grounded in fresh original data."
    metric: "Landmark empirical and theoretical proof across GMMs, VAEs, and LLMs (Nature 631, 755-759)"
    source_url: "https://www.nature.com/articles/s41586-024-07566-y"
    locator: "Nature 631, 755-759 (2024)"
edges:
  requires: []
  synergizes_with:
    - "p5-deep-ttt-silent-collapse"
    - "p1-proxiima-fapg-memory"
    - "p6-verified-experience-shared-skills"
    - "p5-darwin-immune-v050"
  conflicts_with: []
  evolved_from: []
labs:
  - "mit-berkeley-academia"
tags:
  - "model-collapse"
  - "synthetic-data"
  - "tail-erosion"
  - "provenance"
---

## Problem

Long-lived agent memories and self-improving loops naturally recycle yesterday's model summaries, synthetic rollouts, and distilled skills back into tomorrow's prompts and weights. Each recursive pass clips rare edge cases and amplifies high-probability clichés until downstream diversity collapses.

## Mechanism

Treat fresh external observations as a scarce, provenance-tagged resource:

1. Label every memory entry, eval trace, and skill artifact as either primary external observation or model-generated synthesis.
2. Cap recursive re-ingestion depth and keep a fixed retention budget of immutable human/primary data (`p1-proxiima-fapg-memory`).
3. Measure distribution-tail shrinkage and spectral `eRank` across consecutive self-improvement epochs before promoting artifacts.

## Tradeoffs & Failure Boundaries

Strict separation of primary vs synthetic records adds lineage-tagging overhead to memory compilers and slows unconstrained self-bootstrapping, yet prevents irreversible rare-event blindness.
