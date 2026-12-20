---
id: "p5-geometric-decomposition-latent"
title: "Geometric Decomposition of Latent Reasoning Logic"
pillar: "P5"
category: "spectral-collapse"
era: "2026-12"
evidence_tier: "T2"
verdict: "scales-up"
horizon_regimes:
  - "single-turn"
  - "multi-turn-session"
optimizes:
  - "invariant-retention"
  - "oversight-fidelity"
  - "token-efficiency"
symptoms:
  - "rms-spread-illusion"
  - "no-cot-covert-reasoning"
summary: "Uses compact SVD to split continuous latent CoT trajectories into a principal direction (core logical form) and orthogonal subspace (semantic transitions), preventing ill-conditioned convergence under outcome-only rewards."
observations:
  - claim: "Outcome-only latent reasoning objectives allow intermediate states to collapse toward an ideal-exit vector, degrading hard-problem reasoning; aligning principal direction and expanding the orthogonal subspace fixes conditioning."
    metric: "12.7% to 35.5% average relative Pass@1 gain on Llama 3 and Qwen 3 difficult math tasks"
    source_url: "https://arxiv.org/abs/2612.28819"
    locator: "Abstract & latent geometric decomposition"
edges:
  requires:
    - "p5-roy-vetterli-effective-rank"
  synergizes_with:
    - "p5-deep-ttt-silent-collapse"
    - "p5-darwin-immune-v050"
    - "p2-refusal-recovery-looped-lm"
  conflicts_with: []
  evolved_from: []
labs:
  - "independent-researchers"
tags:
  - "latent-cot"
  - "svd"
  - "orthogonal-subspace"
  - "conditioning"
---

## Problem

Continuous latent CoT models compress reasoning into a fixed budget of hidden vectors. When supervised solely on final-answer correctness, intermediate latent vectors can prematurely collapse along a single exit direction, keeping headline variance deceptive while starving multi-step semantic transitions.

## Mechanism

Apply compact singular value decomposition across the latent reasoning trajectory:

1. Extract the principal singular direction representing the core logical spine and align it with the corresponding language-CoT trajectory during distillation.
2. Expand the orthogonal subspace uniformly to preserve transitional reasoning capacity across steps.
3. Monitor spectral conditioning alongside outcome Pass@1 to spot silent trajectory convergence early.

## Tradeoffs & Failure Boundaries

Distillation requires paired language-CoT reference trajectories during training, and orthogonal expansion does not by itself make latent states human-readable. Pair geometric monitors with NLAs or activation probes for safety auditing.
