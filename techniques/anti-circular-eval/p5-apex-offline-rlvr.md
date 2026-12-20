---
id: "p5-apex-offline-rlvr"
title: "APEX: Offline RLVR Accuracy Projection"
pillar: "P5"
category: "anti-circular-eval"
era: "2026-12"
evidence_tier: "T1"
verdict: "scales-up"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
optimizes:
  - "invariant-retention"
  - "token-efficiency"
  - "audit-verifiability"
symptoms:
  - "circular-eval-overfit"
summary: "Formulates offline RLVR on cached verifier-labeled rollouts as a Bernoulli density-ratio projection onto the minimum-KL reference-supported policy with unit verifier accuracy, avoiding heuristic imitation weights."
observations:
  - claim: "Derives population policy consistency, an exact accuracy-gap identity, and a finite-sample error bound scaling inversely with rollout group size and mixed-outcome support."
    metric: "Finite-sample bound scales as 1/[N q (1 - q)] for group size N and accuracy q"
    source_url: "https://arxiv.org/abs/2612.28864"
    locator: "Abstract & offline RLVR projection"
  - claim: "Outperforms reward-weighted/rejection-sampling SFT and online GRPO baselines on ratio-stratified math and multi-turn search tasks."
    metric: "Largest gains on mixed groups with both correct and incorrect labels; beats online GRPO on Search-R1"
    source_url: "https://arxiv.org/abs/2612.28864"
    locator: "Abstract"
edges:
  requires: []
  synergizes_with:
    - "p5-verifier-truth-gap"
    - "p5-gradient-geometry-reward-hacking"
    - "p3-codeverifier-evolving-states"
  conflicts_with: []
  evolved_from: []
labs:
  - "thinking-machines"
  - "independent-researchers"
tags:
  - "apex"
  - "offline-rlvr"
  - "density-ratio"
  - "verifier-labels"
---

## Problem

Practical RLVR pipelines routinely cache rollouts and reuse binary verifier labels offline. Because the learner cannot explore outside reference support, ad-hoc reward-weighted or rejection-sampling SFT fails to isolate the actual policy target induced by KL-regularized binary-verifier RLVR.

## Mechanism

APEX identifies the target as the zero-temperature limit of KL-regularized RLVR: the minimum-KL reference-supported policy with unit verifier accuracy. It fits the KL reward-policy coordinate on logged rollouts via a Bernoulli density-ratio likelihood, using correct responses to anchor support and incorrect responses to subtract invalid probability mass.

## Tradeoffs & Failure Boundaries

Sample efficiency collapses when rollout groups are homogeneous (`q` near 0 or 1), driving the `1/[Nq(1-q)]` bound upward. APEX still inherits any systematic bugs in the underlying binary verifier, so pair it with `p5-verifier-truth-gap` audits.
