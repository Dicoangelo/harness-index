---
id: "p5-benjamini-hochberg-fdr"
title: "Benjamini-Hochberg FDR Multiple-Testing Gate"
pillar: "P5"
category: "anti-circular-eval"
era: "1995-01"
evidence_tier: "T1"
verdict: "scales-up"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "audit-verifiability"
  - "oversight-fidelity"
symptoms:
  - "circular-eval-overfit"
  - "factor-crowding"
summary: "Step-up multiple-hypothesis correction controlling expected false discovery rate across large sweeps of candidate prompts, skills, eval benchmarks, or quantitative alpha factors."
observations:
  - claim: "Proves the step-up BH procedure controls expected false discovery rate at level q under independent (and positively dependent) test statistics across m simultaneous hypotheses."
    metric: "JRSS Series B (1995) 57(1):289-300 formal FDR control theorem"
    source_url: "https://www.math.tau.ac.il/~ybenja/MyPapers/benjamini_hochberg1995.pdf"
    locator: "JRSS Series B (1995) 57(1):289-300 author PDF"
edges:
  requires: []
  synergizes_with:
    - "p5-frontier-alpha-v200"
    - "p5-beyond-pooled-auc"
    - "p5-proof-carrying-scientific-quant-verification"
    - "p6-onus-guilty-until-proven"
    - "p4-talk-is-not-coordination"
  conflicts_with: []
  evolved_from: []
labs:
  - "mit-berkeley-academia"
tags:
  - "bh-fdr"
  - "multiple-testing"
  - "dead-salmon"
  - "falsification"
---

## Problem

Automated agent harnesses test dozens of prompt variants, tool grants, or trading signals against fixed evaluation sets. Picking the best-scoring candidate at raw `p < 0.05` practically guarantees shipping noise once trial multiplicity grows.

## Mechanism

Sort `m` hypothesis p-values in ascending order `p_(1) <= ... <= p_(m)`. Find the largest index `k` such that `p_(k) <= (k / m) * q` (for target false discovery rate `q`, e.g., `0.05` or `0.10`), and reject nulls `1..k`. In Dead-Salmon falsification pipelines (`p5-frontier-alpha-v200`), run randomized null controls alongside real candidates so surviving discoveries must clear both BH-FDR and null-permutation sanity checks.

## Tradeoffs & Failure Boundaries

BH assumes independence or positive regression dependence; strongly negatively correlated or adaptively cherry-picked sweeps require conservative variants (such as BY-FDR) plus untouched out-of-sample holdouts.
