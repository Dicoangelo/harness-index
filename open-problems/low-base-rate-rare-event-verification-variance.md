---
id: "low-base-rate-rare-event-verification-variance"
title: "Low-Base-Rate Rare-Event Verification Variance & Dilution"
pillar: "P5"
status: "open"
evidence_tier: "T2"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
expired_assumption: "High pooled ROC-AUC on replayed incident or backtest logs guarantees precise alerting on rare autonomous breaches."
model7_bottleneck: "Background dilution swamps false positives at <1% alert budgets, validation thresholds fail to transfer across hosts/regimes, and sparse discordant events starve statistical power (fewer than 6 differing pairs)."
related_techniques:
  - "p5-beyond-pooled-auc"
  - "p5-benjamini-hochberg-fdr"
  - "p6-onus-guilty-until-proven"
  - "p5-aggregate-calibration-forging"
symptoms:
  - "circular-eval-overfit"
  - "unverbalized-eval-awareness"
proposed_directions:
  - "Adopt matched hard-negative evaluation benchmarks reporting precision and recall strictly at <=0.1% operational FPR."
  - "Design variance-reduced paired sequential tests calibrated for rare high-consequence agent failures."
summary: "Unresolved measurement bottleneck across security telemetry, rare sabotage auditing, and alpha discovery when decisive failures occur in <1% of episodes."
observations:
  - claim: "At a 1% validation alert budget, TF-IDF flags 50.5% of paired hard negatives vs 0.55% background events, while payload grouped recall drops to zero."
    metric: "82,243-event Sysmon + DARPA OpTC audit (arXiv:2612.22030)"
    source_url: "https://arxiv.org/abs/2612.22030"
    locator: "Abstract"
---

## Why Prior Mitigations Expire

A 0.9% per-episode covert breach looks invisible in small benchmarks yet compounds to 61.3% breach probability over 105 episodes (`p4-covert-assistance`).

## Falsifiable Milestones

Demonstrate calibrated threshold transfer holding <=0.1% hard-negative FPR across unseen hosts and campaigns with >=70% recall on process-lineage attacks.
