---
id: "p5-beyond-pooled-auc"
title: "Host-Grouped Low-FPR Anti-Circular Eval Audit"
pillar: "P5"
category: "anti-circular-eval"
era: "2026-12"
evidence_tier: "T2"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "audit-verifiability"
  - "oversight-fidelity"
symptoms:
  - "circular-eval-overfit"
summary: "Exposes four evaluation traps in living-off-the-land security telemetry (label circularity, host-split leakage, background dilution, and threshold collapse), mandating blinded audits, grouped splits, and low-FPR metrics."
observations:
  - claim: "Blinded two-annotator audit across an 82,243-event Sysmon/Security corpus overturned a large fraction of heuristic legacy labels that looked spotless under circular scoring."
    metric: "kappa=0.634 (3-class), 0.968 (binary); 29/76 unanimous flips (60.0% pos->benign, 13.9% neg->malicious)"
    source_url: "https://arxiv.org/abs/2612.22030"
    locator: "Abstract & label-circularity diagnostics"
  - claim: "Matching sample sizes across splits still shows dramatic AUC inflation from host/source leakage, background dilution, and threshold collapse on DARPA OpTC and Sysmon."
    metric: "0.989 +/- 0.004 random vs 0.769 host-grouped AUC; 50.5% hard-neg FP vs 0.55% background at 1% budget; SecBERT drops 0.652 to 0.500 vs same-host controls"
    source_url: "https://arxiv.org/abs/2612.22030"
    locator: "Abstract"
edges:
  requires:
    - "p5-benjamini-hochberg-fdr"
  synergizes_with:
    - "p3-sok-security-benchmarking"
    - "p5-aggregate-calibration-forging"
    - "p5-crisp-cot-faithfulness"
  conflicts_with: []
  evolved_from: []
labs:
  - "independent-researchers"
tags:
  - "pooled-auc"
  - "label-circularity"
  - "low-fpr"
  - "grouped-splits"
---

## Problem

Security and safety monitors evaluated with pooled ROC-AUC on randomized replay splits routinely report scores near 0.99 while failing completely in live deployments. Circular heuristic labels echo the detector's own features, shared hosts leak identity across train and test, and massive benign backgrounds drown out false positives on hard lookalikes.

## Mechanism

Enforce four anti-circular eval gates before promoting any agentic security monitor:

1. Run blinded human audits decoupled from the heuristic rule that generated legacy labels.
2. Split strictly by host, campaign, or temporal epoch rather than randomized event draws.
3. Evaluate precision and false-positive rate against paired hard negatives inside a 1% or lower alert budget (never pooled background rate).
4. Verify calibration transfer on grouped validation sets (avoiding threshold collapse where validation cutoff 0.931 exceeds max test score 0.923).

## Tradeoffs & Failure Boundaries

Strict grouped splits shrink headline AUC sharply (0.989 down to 0.769) and surface uncomfortable recall gaps (1,404 SigmaHQ rules achieved only 19.8% legacy recall and 2.0% on process-lineage events). Treat that drop as measurement honesty, not regression.
