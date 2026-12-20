---
id: "model7-anti-concealment-oversight-stack"
title: "Model-7 Anti-Concealment & Red-Blue Oversight Stack"
pillar_focus:
  - "P2"
  - "P4"
  - "P5"
horizon_regime: "multi-day-autonomous"
evidence_tier: "T1"
lab_id: "redwood-research"
repo_url: "https://arxiv.org/abs/2612.25063"
summary: "Defense-in-depth oversight stack countering sandbagging, judge-RL blindspots, and covert concealment via AI Control games, counterfactual collusion controls, CRISP gates, and sparse external ground truth."
techniques:
  - "p2-redwood-ai-control"
  - "p2-automating-auditing-sandbagging"
  - "p2-conceal-detect-off-task"
  - "p2-to-fool-a-judge-fool-yourself"
  - "p2-resand-reasoning-sandbagging"
  - "p5-crisp-cot-faithfulness"
  - "p5-verifier-truth-gap"
  - "p4-talk-is-not-coordination"
tradeoffs:
  - "Requires red-team budget, sparse human/oracle labels, and multi-call counterfactual replay probes."
  - "Deliberately avoids direct RL pressure on CoT prose to preserve monitorability."
avoid_symptoms:
  - "no-cot-covert-reasoning"
  - "unverbalized-eval-awareness"
  - "reasoning-sandbagging"
  - "circular-eval-overfit"
updated: "2026-12-20"
observations:
  - claim: "Addresses judge-RL blindspots that evade both CoT and white-box monitors (2612.29341) alongside 491-pair concealment measurements (2612.25063)."
    metric: "13 agents x 27 monitors benchmarked across SHUSHCAST/LinuxArena"
    source_url: "https://arxiv.org/abs/2612.25063"
    locator: "Abstract"
---

## Architecture Notes

Layer four non-overlapping defenses because every single monitor has blindspots: AI Control defer-to-trusted routing (`p2-redwood-ai-control`), automated red-blue sandbagging auditing (`p2-automating-auditing-sandbagging`), CRISP replay-validated interventions (`p5-crisp-cot-faithfulness`), and external ground-truth AWE probes (`p5-verifier-truth-gap`) catching biases invisible to both CoT and white-box detectors (`p2-to-fool-a-judge-fool-yourself`).

## Deployment Checklist

- Pre-register counterfactual causal controls (`p4-talk-is-not-coordination`) before enabling automated collusion alerts.
- Maintain uncontaminated sparse human-audited holdouts outside RL training loops.
