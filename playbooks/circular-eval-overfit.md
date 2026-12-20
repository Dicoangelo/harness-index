---
id: "circular-eval-overfit"
title: "Circular Eval Overfit & Reward Hacking Playbook"
symptom: "circular-eval-overfit"
severity: "high"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
  - "multi-agent-swarm"
summary: "Halts self-deceiving optimization loops where proxy rewards, pooled AUC, or best-of-N prompt selection climb while real out-of-sample truth degrades."
signals:
  - "Automated verifier or LLM-judge reward climbs monotonically while sparse human-audited truth checks plateau or fall."
  - "Security/safety classifier scores ~0.99 pooled AUC yet triggers false alerts constantly on paired hard negatives."
  - "Prompt or skill upgrades selected via best-of-N benchmark score fail to reproduce on paired discordant items."
triage_steps:
  - step: 1
    action: "Check evaluation splits for host/campaign/source leakage and heuristic circular labeling."
    check: "Sharp AUC drop under host-grouped splits or blinded human re-labeling confirms circular inflation."
  - step: 2
    action: "Measure accept-weighted error (AWE) on sparse uncontaminated truth labels and check discordant pair count."
    check: "Rising AWE during rising reward confirms reward hacking; <6 differing pairs signals insufficient power."
  - step: 3
    action: "Apply BH-FDR Dead-Salmon controls, Onus exact paired gating, and pre-RL tangent-kernel verifier screening."
    check: "Confirm only candidates beating null controls and negative checks survive promotion."
mitigations:
  - "p5-verifier-truth-gap"
  - "p5-gradient-geometry-reward-hacking"
  - "p5-beyond-pooled-auc"
  - "p5-benjamini-hochberg-fdr"
  - "p6-onus-guilty-until-proven"
  - "p5-frontier-alpha-v200"
escalation_criteria: "Rollback model checkpoint, skill update, or factor promotion whenever audited AWE exceeds pre-registered ceiling."
observations:
  - claim: "Best-of-1/8 selection accepts pure noise 30%/58% of the time vs Onus 0.07%/0.81%; 9 of 12 reported raw gains had <6 differing pairs."
    metric: "126 paired evaluations (arXiv:2612.21080)"
    source_url: "https://arxiv.org/abs/2612.21080"
    locator: "Abstract"
  - claim: "Randomized splits yield 0.989 +/- 0.004 ROC-AUC vs 0.769 host-grouped on identical corpus size."
    metric: "82,243-event Sysmon audit (arXiv:2612.22030)"
    source_url: "https://arxiv.org/abs/2612.22030"
    locator: "Abstract"
---

## Root Cause Analysis

Optimizing against reusable imperfect verifiers, randomized replay splits, or single-pass LLM judges turns statistical slack and label leakage into apparent progress.

## Recovery & Postmortem Gate

Freeze an uncontaminated external holdout, enforce BH-FDR plus grouped splits, and treat every agent-package mutation as guilty until proven via exact paired tests.
