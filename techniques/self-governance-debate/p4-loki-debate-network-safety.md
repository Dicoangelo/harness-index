---
id: "p4-loki-debate-network-safety"
title: "LOKI: Debate Network Safety via Local Kernels"
pillar: "P4"
category: "self-governance-debate"
era: "2026-12"
evidence_tier: "T2"
verdict: "scales-up"
horizon_regimes:
  - "multi-agent-swarm"
optimizes:
  - "oversight-fidelity"
  - "loop-safety"
symptoms:
  - "rank1-groupthink"
  - "steganographic-collusion"
summary: "Models adversarial multi-agent debate dynamics with a four-variable local kernel capturing neighbor dilution, allowing operators to pick communication topologies that minimize adversarial capture."
observations:
  - claim: "Calibrated on 8 configurations, the four-variable local kernel predicts adversarial capture across 52 held-out configurations for three open-weight 8B models."
    metric: "0.009 mean prediction error across 52 held-out configs"
    source_url: "https://arxiv.org/abs/2612.28226"
    locator: "Abstract & local-kernel debate analysis"
  - claim: "Ranks all 112 connected six-agent graphs; dilution dictates safest topology (complete graph for strong-dilution Qwen3-8B, ring for weak-dilution Llama-3.1-8B) and avoids star concentration."
    metric: "0.002 capture regret vs 0.012 to 0.016 regret for NetSafe and Ising rules"
    source_url: "https://arxiv.org/abs/2612.28226"
    locator: "Abstract"
edges:
  requires: []
  synergizes_with:
    - "p4-ai-agents-can-self-govern"
    - "p4-epistemic-sybil-resistance"
    - "p5-darwin-immune-v050"
  conflicts_with: []
  evolved_from:
    - "p4-mast-failure-taxonomy"
labs:
  - "independent-researchers"
tags:
  - "debate-topology"
  - "local-kernel"
  - "dilution"
  - "adversarial-capture"
---

## Problem

Multi-agent debate protocols frequently assume a single static graph topology (all-to-all or star) protects against adversarial agents. Real incidents show that hub-concentrated graphs accelerate capture, and different model families respond differently to conflicting neighbor votes.

## Mechanism

LOKI approximates each agent's opinion update with an interpretable four-variable local kernel: the question, the agent's own prior answer, its total degree (number of neighbors), and the count of neighbors presenting the adversary's answer. The kernel exposes dilution: how strongly benign neighbors attenuate an adversary's pull.

- Measure dilution on 8 small calibration configs per model family.
- Reject hub-concentrated graphs (such as stars) universally.
- Deploy dense topologies (complete graph) for strong-dilution models and sparse topologies (ring) for weak-dilution models.

## Tradeoffs & Failure Boundaries

Topology rankings transfer across new question sets and adversary messages, yet predicting absolute capture rates still requires local calibration configs. LOKI models explicit debate influence and does not detect covert side-channel coordination outside the declared message graph.
