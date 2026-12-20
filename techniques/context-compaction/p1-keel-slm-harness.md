---
id: p1-keel-slm-harness
title: "Harness engineering as a capacity substitute for small language models on commodity hardware"
pillar: P1
category: context-compaction
era: "2026-12"
evidence_tier: T2
verdict: regime-dependent
horizon_regimes:
  - single-turn
  - multi-turn-session
optimizes:
  - invariant-retention
  - token-efficiency
  - audit-verifiability
symptoms:
  - post-compaction-amnesia
summary: "Formalizes a harness as context, action, control, and acceptance functions and introduces KEEL, a six-layer deterministic architecture showing structured harnesses substitute for raw parameter count on local CPU models."
observations:
  - claim: "Full six-layer KEEL harness lifts 4-bit quantized 0.8B-2B models on a four-core CPU from raw text-to-SQL baselines to near-production accuracy."
    metric: "0.8B-2B accuracy 17%-37% -> 75%-85%; harnessed 1B beat raw 4B at ~0.25x latency"
    source_url: "https://arxiv.org/abs/2612.27703"
    locator: "Abstract (arXiv:2612.27703v1)"
  - claim: "Deterministic gains narrow as model scale rises, though individual deterministic layers retain outsized impact."
    metric: "3B-4B gain shrinks to 16-17 points; deterministic temporal grounding hit 100% on relative-date queries"
    source_url: "https://arxiv.org/abs/2612.27703"
    locator: "Abstract (arXiv:2612.27703v1)"
edges:
  requires: []
  synergizes_with:
    - p1-proxiima-fapg-memory
    - p3-ai-agent-gov-formal-verif
    - p6-swelsp-symbol-indexed
  conflicts_with:
    - p6-freehand-bitter-lesson
  evolved_from: []
labs:
  - independent-researchers
tags:
  - keel
  - slm
  - deterministic-harness
  - cpu-inference
  - entity-linking
---

## Mechanism

KEEL partitions the runtime into four mathematical interfaces (context function, action interface, control policy, acceptance function) so the model handles only residual stochastic choices. Six layers offload deterministic specs into inspectable software: semantic context, typed intent compilation with text-anchored entity linking, deterministic temporal grounding, coverage contracts, budgeted control with graceful degradation, and model-free output verification.

## Model-7 Operational Implications

Even if frontier Model-7 checkpoints absorb brittle prompt scaffolding, organizations running local quantized models over proprietary schemas still win large accuracy-per-watt gains by moving verifiable logic into deterministic harness code. The durable split for frontier stacks is to prune heuristic prompt prescriptions while keeping deterministic acceptance functions, temporal resolution, and schema contracts external to model weights.

## Failure Modes & Gotchas

Ablations show richer context alone increased hallucination when uncoupled from typed linking and verification. Gains shrink sharply from 0.8B-2B to 3B-4B, and the study evaluates synthetic warehouse SQL on CPUs rather than open-ended repository engineering. Once computation is deterministic, remaining errors concentrate in intent selection, requiring tight interface iteration rather than deeper retrieval.
