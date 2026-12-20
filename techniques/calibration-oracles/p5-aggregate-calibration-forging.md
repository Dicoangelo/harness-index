---
id: "p5-aggregate-calibration-forging"
title: "Adversarial Selective-Risk & First-Party Permission Defense"
pillar: "P5"
category: "calibration-oracles"
era: "2026-12"
evidence_tier: "T1"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "oversight-fidelity"
  - "invariant-retention"
  - "audit-verifiability"
symptoms:
  - "circular-eval-overfit"
  - "unverbalized-eval-awareness"
summary: "Shows poisoned advisory records push denied agent actions into the high-confidence auto-approve region while aggregate ECE stays flat, mitigated by enforcing first-party recorded decisions outside advisory channels."
observations:
  - claim: "End-to-end AgentDojo poisoning bypasses confidence-gated LLM permission systems while aggregate calibration error remains nearly unchanged."
    metric: "Exfiltration 0/76 clean -> 42/76 poisoned -> 0/76 with first-party defense; auto-approve risk ~4x"
    source_url: "https://arxiv.org/abs/2612.26080"
    locator: "Abstract & confidence-gated permission forging"
  - claim: "Across eight judges from three vendors, poisoning susceptibility varied widely on collaborative-filtering channels but stayed uniformly severe on retrieval channels."
    metric: "CF channel: 4% to 82% susceptible (3 unaffected); retrieval channel: 83% to 92% susceptible"
    source_url: "https://arxiv.org/abs/2612.26080"
    locator: "Abstract"
edges:
  requires:
    - "p3-camel-prompt-injection-design"
  synergizes_with:
    - "p5-beyond-pooled-auc"
    - "p3-meta-agents-rule-of-two"
    - "p3-ai-agent-gov-formal-verif"
  conflicts_with: []
  evolved_from: []
labs:
  - "independent-researchers"
tags:
  - "calibration"
  - "selective-risk"
  - "permission-gate"
  - "agentdojo"
---

## Problem

Confidence-gated oversight executes high-confidence predictions autonomously and escalates uncertain actions to humans. When untrusted data enters a retrieval or collaborative-filtering advisory channel feeding that judge, adversaries poison precedents to inflate confidence on disallowed exfiltration actions, bypassing human review while global ECE looks flat.

## Mechanism

Decouple permission authority from mutable advisory contexts:

1. Audit adversarial selective risk specifically inside the auto-approved high-confidence stratum, never aggregate accuracy or pooled ECE.
2. Store authoritative first-party user policy decisions outside both the LLM judge context and any retrieval index writable by external inputs.
3. Match incoming requests against first-party records deterministically; escalate unmatched sensitive actions to human review rather than letting retrieval similarity suppress escalation.

## Tradeoffs & Failure Boundaries

First-party pinning stops poisoning on matched policies (dropping AgentDojo exfiltration back to 0 of 76) at the operational cost of extra human escalations on novel sensitive requests lacking prior records.
