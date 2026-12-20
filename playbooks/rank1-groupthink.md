---
id: "rank1-groupthink"
title: "Rank-1 Groupthink & Epistemic Sybil Playbook"
symptom: "rank1-groupthink"
severity: "high"
horizon_regimes:
  - "multi-agent-swarm"
  - "multi-day-autonomous"
summary: "Prevents correlated multi-agent echoes and shared-root Sybil voting from inflating posterior confidence during debate, synthesis, or factor selection."
signals:
  - "Multiple distinct agent personas reach near-identical wording or conclusions citing the same upstream snippet."
  - "Adding more debate rounds or spawning more agents increases self-reported confidence without new external evidence."
  - "Spectral eRank of ensemble outputs collapses near 1 despite multi-vendor model mix."
triage_steps:
  - step: 1
    action: "Trace evidential ancestry hashes behind every agreeing agent report."
    check: "Multiple reports mapping to 1 root source confirm epistemic Sybil inflation rather than independent corroboration."
  - step: 2
    action: "Inspect debate network topology for hub concentration and measure neighbor dilution."
    check: "Star-shaped graphs or mismatched density amplify adversarial capture and premature consensus."
  - step: 3
    action: "Switch aggregation to ancestry-weighted consensus, LOKI-safe topology, and Unified Rank-per-Dollar pruning."
    check: "Posterior coverage remains calibrated as synthetic replica count scales."
mitigations:
  - "p4-epistemic-sybil-resistance"
  - "p4-loki-debate-network-safety"
  - "p5-darwin-immune-v050"
  - "p5-roy-vetterli-effective-rank"
  - "p5-shumailov-model-collapse-nature"
  - "p4-ai-agents-can-self-govern"
escalation_criteria: "Require fresh primary source retrieval whenever effective independent root count equals 1 across >= 3 agreeing agents."
observations:
  - claim: "Scaling report multiplicity from 1 to 32 on one evidence root collapses naive posterior coverage from 0.940 to 0.263."
    metric: "20,000+ controlled LLM-agent calls (arXiv:2609.01873)"
    source_url: "https://arxiv.org/abs/2609.01873"
    locator: "Abstract"
---

## Root Cause Analysis

Shared base-model training biases (`gamma_cal = 0.719`), recycled summaries, and single-root retrieval create illusory unanimity where adding votes reduces calibration instead of improving accuracy.

## Recovery & Postmortem Gate

Enforce immutable evidence-root IDs on every claim, reject embedding-only deduplication, and track `eRank` alongside raw vote count.
