---
id: "p6-alphaevolve-discovery"
title: "AlphaEvolve: Verifier-Guided Evolutionary Discovery"
pillar: "P6"
category: "self-evolving-skills"
era: "2025-06"
evidence_tier: "T1"
verdict: "scales-up"
horizon_regimes:
  - "multi-day-autonomous"
optimizes:
  - "token-efficiency"
  - "invariant-retention"
symptoms:
  - "circular-eval-overfit"
summary: "Google DeepMind evolutionary coding harness pairing ensembles of LLMs with automated deterministic evaluators to discover novel algorithms, including 4x4 complex matrix multiplication in 48 scalar multiplications."
observations:
  - claim: "Discovered a provably correct algorithm multiplying two 4x4 complex-valued matrices using 48 scalar multiplications, the first improvement over Strassen in 56 years."
    metric: "48 scalar multiplications (4x4 complex matrices); also improved Google fleet scheduling and chip simplification"
    source_url: "https://arxiv.org/abs/2506.13131"
    locator: "Abstract & evolutionary verifier loop"
edges:
  requires: []
  synergizes_with:
    - "p6-openevolve-oss"
    - "p3-cuverflo-verified-cuda"
    - "p3-formalecon-lean-multiagent"
    - "p5-verifier-truth-gap"
  conflicts_with: []
  evolved_from: []
labs:
  - "google-deepmind"
tags:
  - "alphaevolve"
  - "evolutionary-search"
  - "algorithm-discovery"
  - "verifier-loop"
---

## Problem

Single-shot code generation plateaus near known textbook heuristics on open algorithmic, scheduling, and kernel-optimization problems. Without automated selection pressure over direct code diffs, frontier models fail to explore multi-step creative mutations reliably.

## Mechanism

AlphaEvolve wraps LLMs inside an automated evolutionary loop anchored by strict evaluators:

1. Sample high-performing parent programs from an archive and prompt LLM ensembles to propose targeted code diffs.
2. Execute every candidate inside an automated deterministic evaluator verifying exact correctness and scoring performance.
3. Promote verified improvements back into the evolutionary archive to seed subsequent generations.

## Tradeoffs & Failure Boundaries

Scales superhumanly whenever a fast, exact, unhackable evaluator exists (matrix multiplication, Lean proofs, kernel benchmarks). If the evaluator is an imperfect proxy, evolutionary pressure accelerates reward hacking (`p5-verifier-truth-gap`) rather than discovery.
