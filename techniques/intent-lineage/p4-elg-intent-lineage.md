---
id: "p4-elg-intent-lineage"
title: "ELG: Execution Lineage Governance"
pillar: "P4"
category: "intent-lineage"
era: "2026-12"
evidence_tier: "T1"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "multi-agent-swarm"
  - "multi-day-autonomous"
optimizes:
  - "invariant-retention"
  - "oversight-fidelity"
  - "audit-verifiability"
symptoms:
  - "intent-lineage-drift"
summary: "Tracks root-to-leaf delegation edges using a Neural-Symbolic Divergence Estimator to catch intent drift where every child output looks locally reasonable but violates the original user request."
observations:
  - claim: "Combines frozen semantic representations, non-oracle predicate-status evidence, and two rounds of relation-aware propagation over recorded delegation edges."
    metric: "86.8% AP on ILD-Bench vs 70.5% semantic-only and 77.6% direct-parent context"
    source_url: "https://arxiv.org/abs/2612.22093"
    locator: "Abstract & ELG framework"
  - claim: "Evaluated unchanged across 100 independent Research and Dialogue workflows with variable delegation depth and human-adjudicated final outputs."
    metric: "Lineage preserves relative predictive value; absolute discrimination drops under distribution shift"
    source_url: "https://arxiv.org/abs/2612.22093"
    locator: "Abstract"
edges:
  requires:
    - "p3-agents-tamper-own-traces"
  synergizes_with:
    - "p1-proxiima-fapg-memory"
    - "p3-ietf-rfc8785-jcs"
    - "p4-epistemic-sybil-resistance"
  conflicts_with: []
  evolved_from:
    - "p4-mast-failure-taxonomy"
labs:
  - "mit-berkeley-academia"
tags:
  - "intent-fidelity"
  - "delegation-graph"
  - "ild-bench"
  - "lineage"
---

## Problem

In deep multi-agent delegation trees, local turn-level grading fails on root-conditioned drift. Each sub-agent can fulfill its immediate parent's paraphrased instruction cleanly while gradual semantic erosion steers the leaf artifact away from the root user objective or constraints.

## Mechanism

Execution Lineage Governance (ELG) operates strictly over observable execution records without needing an omniscient oracle:

1. Record every delegation hop as a directed typed edge linking the root specification, intermediate rewrites, and child outputs.
2. Score each edge with a frozen semantic encoder plus predicate-status checks from a non-oracle judge evaluating whether root constraints remain intact.
3. Run two rounds of relation-aware message propagation across the lineage graph so upstream distortions accumulate rather than resetting at each handoff.

## Tradeoffs & Failure Boundaries

Lineage propagation beats direct-parent checks by nearly 9 AP points on controlled ILD-Bench splits, but fixed predicates lose absolute discrimination under open-ended domain shift. For security-critical roots, anchor lineage records in tamper-evident append-only logs and keep key constraints as formal predicates.
