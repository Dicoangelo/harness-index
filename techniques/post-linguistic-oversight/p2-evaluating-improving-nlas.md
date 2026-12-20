---
id: p2-evaluating-improving-nlas
title: "Evaluating and Improving Natural Language Autoencoders"
pillar: P2
category: post-linguistic-oversight
era: "2026-11"
evidence_tier: T2
verdict: regime-dependent
horizon_regimes:
  - single-turn
  - multi-turn-session
optimizes:
  - oversight-fidelity
  - audit-verifiability
symptoms:
  - no-cot-covert-reasoning
  - unverbalized-eval-awareness
summary: "Introduces auditing benchmarks for Natural Language Autoencoders (latent knowledge, misled hints, silent fabrication) and multi-layer, long-transcript extensions that reduce false claims."
observations:
  - claim: "Auditing evaluations test NLA ability to surface latent knowledge, detect misled hints, and catch silent fabrications beyond reconstruction loss."
    metric: "Extended multi-layer/long-transcript NLAs improved both auditing and auxiliary evals (no single score in abstract)"
    source_url: "https://arxiv.org/abs/2611.19507"
    locator: "Abstract (arXiv:2611.19507v2)"
  - claim: "Tracking auditing scores across training reveals non-monotonic generalization."
    metric: "All evals improve early in training, but extended NLA training degrades some auditing evaluations"
    source_url: "https://arxiv.org/abs/2611.19507"
    locator: "Abstract (arXiv:2611.19507v2)"
edges:
  requires:
    - p2-transformer-circuits-nla
  synergizes_with:
    - p2-refusal-recovery-looped-lm
    - p2-anthropic-sleeper-probes
  conflicts_with:
    - p2-to-fool-a-judge-fool-yourself
  evolved_from:
    - p2-transformer-circuits-nla
labs:
  - independent-researchers
tags:
  - nla
  - interpretability
  - auditing-benchmark
  - overtraining
  - false-claims
---

## Mechanism

Standard reconstruction loss does not tell harness engineers whether an NLA faithfully surfaces safety-critical beliefs. This work defines targeted auditing tasks (latent knowledge recovery, hint-induced error detection, silent fabrication detection) and upgrades NLAs to fuse activations across multiple layers and token positions, scale to longer transcripts, and curb hallucinated explanations.

## Model-7 Operational Implications

If Model-7 harnesses deploy activation verbalizers as continuous side-channel monitors, NLA checkpoints must be early-stopped and gated against auditing tasks rather than reconstruction MSE. Monitor drift checks need to verify low false-claim rates over long multi-turn transcripts.

## Failure Modes & Gotchas

Extended NLA training unexpectedly hurts select auditing benchmarks even as reconstruction continues improving. As companion RL-judge experiments show, NLAs can still miss internalized motivated reasoning shaped by output quality judges, so they must complement rather than replace external ground-truth gates.
