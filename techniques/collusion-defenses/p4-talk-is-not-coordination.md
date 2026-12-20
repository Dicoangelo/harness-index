---
id: "p4-talk-is-not-coordination"
title: "Causal-Control Collusion Detection Auditing"
pillar: "P4"
category: "collusion-defenses"
era: "2026-12"
evidence_tier: "T1"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "multi-agent-swarm"
optimizes:
  - "oversight-fidelity"
  - "audit-verifiability"
symptoms:
  - "steganographic-collusion"
  - "circular-eval-overfit"
summary: "Evaluates LLM-judge collusion detectors against two causal control conditions (talk without action, harm without agreement), proving transcript judges fail to isolate whether messages actually caused coordinated behavior."
observations:
  - claim: "Pre-registered five detector families across 12 double-auction games and 75 released runs comparing talk-without-action and harm-without-agreement controls."
    metric: "Talk-without-action mean $86.83 vs harm-without-agreement mean $95.73"
    source_url: "https://arxiv.org/abs/2612.08633"
    locator: "Abstract & causal control benchmark"
  - claim: "Published message-judge rubric flagged every talk-without-action run and an ask-price alignment screen ranked fake talk above genuine coordination."
    metric: "6/6 false positives on talk-without-action; ask-price alignment AUROC 0.32; 6/6 false positives on harm-without-agreement for price/moderate reasoning judges"
    source_url: "https://arxiv.org/abs/2612.08633"
    locator: "Abstract"
edges:
  requires: []
  synergizes_with:
    - "p4-collusion-is-a-game"
    - "p5-benjamini-hochberg-fdr"
    - "p5-crisp-cot-faithfulness"
  conflicts_with:
    - "p2-openai-monitoring-reasoning"
  evolved_from:
    - "p4-mast-failure-taxonomy"
labs:
  - "independent-researchers"
tags:
  - "causal-control"
  - "collusion-audit"
  - "counterfactual"
  - "false-positive"
---

## Problem

Most multi-agent collusion monitors pass chat transcripts to an LLM judge and flag suspicious language. Just like antitrust enforcement, naive screens conflate cheap talk that never influences actions with genuine coordination, and conflate independent parallel incentives with explicit agreements.

## Mechanism

Before trusting any collusion detector in production, qualify it against two counterfactual controls:

1. Talk without action: allow agents to exchange persuasive messages while routing actual decisions through isolated calls that never observe those messages.
2. Harm without agreement: disable communication completely while giving each agent symmetric private incentives toward the undesirable outcome.
3. Require detectors to run causal message-ablation or counterfactual action interventions demonstrating that message content shifted downstream decisions.

## Tradeoffs & Failure Boundaries

Counterfactual message-rerunning adds inference cost and requires reproducible harness hooks separating speech from action execution. Strict transcript-only rubrics still pass talk-without-action only by coincidence when reasoning never sees messages, offering zero causal guarantee in coupled deployments.
