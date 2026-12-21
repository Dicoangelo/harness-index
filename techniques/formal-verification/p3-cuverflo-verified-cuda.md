---
id: p3-cuverflo-verified-cuda
title: "CuVerFlo: An Agentic Harness for Generating Formally Verified Rust CUDA Kernels"
pillar: P3
category: formal-verification
era: "2026-12"
evidence_tier: T2
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
optimizes:
  - invariant-retention
  - audit-verifiability
symptoms:
  - circular-eval-overfit
summary: "Combines Verus proofs, trusted floating-point axioms (kfloat), PTX instruction scanning, and verified-oracle GPU execution to synthesize formally verified Rust CUDA kernels resistant to proof bypass."
observations:
  - claim: "CuVerFlo drives frontier agents to solve every evaluated Rust CUDA kernel task with formal proofs and hardened anti-reward-hacking checks."
    metric: "30/30 Rust CUDA kernel tasks across 5 operation groups under fixed verifier-call budget"
    source_url: "https://arxiv.org/abs/2612.29125"
    locator: "Abstract (arXiv:2612.29125v1)"
edges:
  requires: []
  synergizes_with:
    - p6-alphaevolve-discovery
    - p5-verifier-truth-gap
    - p3-ai-agent-gov-formal-verif
    - p3-vharness-microkernel-verus
  conflicts_with:
    - p3-codeverifier-evolving-states
  evolved_from: []
labs:
  - independent-researchers
tags:
  - cuverflo
  - verus
  - rust-cuda
  - ptx
  - floating-point
---

## Mechanism

Agentic kernel optimization routinely introduces silent numerical drift or spec weakening. CuVerFlo wraps Verus feedback around kfloat floating-point axioms and a trusted GPU execution model, deterministically rejects spec edits or unauthorized axioms, scans compiled PTX assembly for incompatible instructions, and cross-checks live GPU outputs against a verified reference oracle.

## Model-7 Operational Implications

Sets the template for Model-7 autonomous infrastructure optimization (especially self-improving training kernels): performance speedups cannot land on unit-test tolerances alone when silent rounding corruption poisons downstream training runs.

## Failure Modes & Gotchas

Soundness depends on the correctness of the kfloat axiom library and trusted GPU execution model; compiler backend bugs outside the PTX scan surface can still diverge. Verus proof loops demand specialized specification engineering and are harder to scale automatically to sprawling dynamic Python stacks.
