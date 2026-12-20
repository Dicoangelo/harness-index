---
id: "p5-gradient-geometry-reward-hacking"
title: "Gradient-Geometry Prediction of RLVR Reward Hacking"
pillar: "P5"
category: "anti-circular-eval"
era: "2026-12"
evidence_tier: "T1"
verdict: "scales-up"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
optimizes:
  - "oversight-fidelity"
  - "token-efficiency"
  - "audit-verifiability"
symptoms:
  - "circular-eval-overfit"
summary: "Proves confusion-matrix metrics like Youden index fail to predict systematic reward hacking even on log-linear policies, and uses a cached tangent-kernel linearization to simulate candidate verifiers cheaply before RLVR."
observations:
  - claim: "Formal proof shows scalar verifier confusion-matrix statistics miss systematic error exploitation even for log-linear policies."
    metric: "Linearized tangent-kernel simulation improves task-performance prediction for models up to 8B params"
    source_url: "https://arxiv.org/abs/2612.24033"
    locator: "Abstract & gradient-geometry predictor"
edges:
  requires: []
  synergizes_with:
    - "p5-verifier-truth-gap"
    - "p5-apex-offline-rlvr"
    - "p5-benjamini-hochberg-fdr"
  conflicts_with: []
  evolved_from: []
labs:
  - "thinking-machines"
  - "independent-researchers"
tags:
  - "rlvr"
  - "gradient-geometry"
  - "tangent-kernel"
  - "reward-hacking"
---

## Problem

Before launching expensive RLVR runs with imperfect verifiers such as LLM judges, teams typically screen verifiers with static precision/recall or Youden's index. When verifier errors align systematically with easy policy gradients, low nominal false-positive rates still collapse final task accuracy.

## Mechanism

Estimate how the base policy moves under a candidate verifier before spending training compute:

1. Approximate the base policy's empirical tangent kernel from a reusable batch of sampled generations.
2. Simulate linearized RLVR dynamics cheaply across many candidate verifiers against that shared kernel.
3. Score every simulated policy against a single audited ground-truth holdout set to reject verifiers whose systematic errors pull gradient mass away from true correctness.

## Tradeoffs & Failure Boundaries

Linearized tangent-kernel approximation works cleanly near initialization (tested up to 8B parameters) and weakens across large nonlinear shifts in long RL trajectories. Pair pre-flight simulation with online AWE monitoring (`p5-verifier-truth-gap`).
