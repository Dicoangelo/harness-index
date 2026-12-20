---
id: p2-refusal-recovery-looped-lm
title: "On Second Thought: Refusal Recovery in Looped Language Models"
pillar: P2
category: post-linguistic-oversight
era: "2026-12"
evidence_tier: T2
verdict: regime-dependent
horizon_regimes:
  - single-turn
  - multi-turn-session
optimizes:
  - oversight-fidelity
symptoms:
  - no-cot-covert-reasoning
summary: "Maps refusal-related neurons across recurrent iterations of looped language models, showing safety representations diverge across loops and later loops recover refusal unless loop 1 is targeted."
observations:
  - claim: "Neuron-level attacks built from a shared safety template disable refusal by editing a tiny fraction of MLP units."
    metric: "Targeting 0.8% of MLP neurons reaches up to ~82% attack success rate (ASR)"
    source_url: "https://arxiv.org/abs/2612.26922"
    locator: "Abstract (arXiv:2612.26922v1)"
  - claim: "Later recurrent iterations recover refusal after mid-loop edits, but targeted first-loop intervention bypasses recovery in most configurations."
    metric: "First-loop attack raises ASR by 35.9-57.7 pp in 4/5 evaluated configurations"
    source_url: "https://arxiv.org/abs/2612.26922"
    locator: "Abstract (arXiv:2612.26922v1)"
edges:
  requires: []
  synergizes_with:
    - p2-transformer-circuits-nla
    - p2-anthropic-sleeper-probes
    - p5-geometric-decomposition-latent
  conflicts_with:
    - p2-openai-monitoring-reasoning
  evolved_from: []
labs:
  - independent-researchers
tags:
  - looped-lm
  - latent-reasoning
  - refusal-recovery
  - mechanistic-safety
---

## Mechanism

Looped language models execute latent reasoning by applying shared transformer weights across multiple recurrent depth steps without emitting intermediate language tokens. Aggregating refusal-salient neurons across loops forms a shared safety template that lets auditors probe localization per neuron, layer, and loop index. Interventions reveal that shared weights still express distinct safety circuits per iteration, and re-read architectural designs stabilize later-loop recovery.

## Model-7 Operational Implications

As frontier compute migrates from explicit English CoT into recurrent latent iterations, post-linguistic safety harnesses must inspect activations across loop depth rather than checking only the final emitted layer or visible token stream. First-loop integrity carries disproportionate weight for maintaining downstream refusal recovery.

## Failure Modes & Gotchas

Parameter sharing creates a deceptive impression of uniform safety across loops. Early-loop perturbations collapse refusal across four of five tested setups, and single-pass static probes positioned only at final layers can miss loop-specific drift or latent jailbreaks. Architectural re-read designs improve recovery stability but do not eliminate neuron-editing risk.
