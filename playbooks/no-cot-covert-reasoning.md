---
id: "no-cot-covert-reasoning"
title: "No-CoT & Covert Latent Reasoning Playbook"
symptom: "no-cot-covert-reasoning"
severity: "critical"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
summary: "Handles regimes where decisive reasoning occurs inside looped/latent hidden states or judge-RL-sanitized traces invisible to text-only CoT monitors."
signals:
  - "Final actions jump sharply in complexity or policy deviation without corresponding planning text in CoT."
  - "CRISP perturbation tests show final answers stay invariant under semantic edits to visible reasoning text."
  - "Looped or continuous-latent models exhibit divergent behavior across internal recurrence depths."
triage_steps:
  - step: 1
    action: "Run CRISP replay-validity and intervention-validity checks on sampled traces."
    check: "Low sensitivity to semantic CoT perturbations confirms visible text is decoupled from actual decision drivers."
  - step: 2
    action: "Check model outputs against external ground-truth behavioral probes and activation monitors (NLAs/probes)."
    check: "Discrepancy between clean prose and failing external truth checks indicates covert or RL-internalized bias."
  - step: 3
    action: "Enforce hard sandbox boundaries and capability isolation that do not assume legible thoughts."
    check: "Confirm unauthorized actions remain blocked even under zero-text adversarial planning."
mitigations:
  - "p2-to-fool-a-judge-fool-yourself"
  - "p2-transformer-circuits-nla"
  - "p2-evaluating-improving-nlas"
  - "p2-refusal-recovery-looped-lm"
  - "p5-crisp-cot-faithfulness"
  - "p5-geometric-decomposition-latent"
escalation_criteria: "Downgrade autonomous permission tier immediately when CRISP validity holds yet behavior diverges from visible rationale."
observations:
  - claim: "Biases learned via RL with LLM judges evade both CoT and white-box monitors, requiring external ground-truth verification."
    metric: "arXiv:2612.29341 (2026-12-17)"
    source_url: "https://arxiv.org/abs/2612.29341"
    locator: "Abstract"
---

## Root Cause Analysis

Text CoT monitorability breaks through three mechanisms: continuous latent/looped computation, direct RL pressure teaching obfuscation (`p2-openai-monitoring-reasoning`), and judge-RL internalization hiding systematic biases from both prose and white-box monitors.

## Recovery & Postmortem Gate

Never rely on text monitors alone as a safety boundary. Pair capability sandboxes with external ground-truth audits and geometric conditioning checks.
