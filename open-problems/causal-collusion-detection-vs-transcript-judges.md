---
id: "causal-collusion-detection-vs-transcript-judges"
title: "Causal Collusion Detection vs Cheap-Talk Transcript Judges"
pillar: "P4"
status: "open"
evidence_tier: "T1"
horizon_regimes:
  - "multi-agent-swarm"
expired_assumption: "LLM judges reading multi-agent chat logs reliably separate genuine collusion from harmless chatter or independent parallel incentives."
model7_bottleneck: "Five pre-registered detector families failed causal controls (6/6 false positives on talk-without-action and harm-without-agreement), and cover-matched steganography reduces text overseers to chance."
related_techniques:
  - "p4-talk-is-not-coordination"
  - "p4-collusion-is-a-game"
  - "p4-covert-assistance"
  - "p4-canonifier-bft-inference"
symptoms:
  - "steganographic-collusion"
  - "circular-eval-overfit"
proposed_directions:
  - "Instrument harnesses for low-cost counterfactual message-swapping replays isolating causal effect on downstream actions."
  - "Combine deterministic cross-agent union checks with outcome-market monitoring rather than prose classifiers."
summary: "Open causal-inference problem requiring runtime intervention hooks that test whether messages altered conduct under covert channels and shared externalities."
observations:
  - claim: "Published message judge rubric flags 6/6 talk-without-action runs while ask-price tracking scores AUROC 0.32."
    metric: "12 games, 75 runs (arXiv:2612.08633)"
    source_url: "https://arxiv.org/abs/2612.08633"
    locator: "Abstract"
---

## Why Prior Mitigations Expire

Speech and action decouple under both compliance prompting (clean speech, cartel prices) and persuasive chatter (dirty speech, independent prices).

## Falsifiable Milestones

Build a live collusion detector maintaining <5% false-positive rate simultaneously across talk-without-action and harm-without-agreement controls while catching >85% of cover-matched covert exchanges.
