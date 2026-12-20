---
id: "p4-mast-failure-taxonomy"
title: "MAST: Multi-Agent System Failure Taxonomy"
pillar: "P4"
category: "intent-lineage"
era: "2025-03"
evidence_tier: "T1"
verdict: "scales-up"
horizon_regimes:
  - "multi-agent-swarm"
  - "multi-turn-session"
optimizes:
  - "audit-verifiability"
  - "oversight-fidelity"
  - "loop-safety"
symptoms:
  - "intent-lineage-drift"
  - "rank1-groupthink"
summary: "Empirical taxonomy of 14 multi-agent failure modes clustered across system design, inter-agent misalignment, and task verification, built from 1,600+ annotated traces across seven frameworks."
observations:
  - claim: "Introduces MAST-Data covering 1,600+ annotated traces across 7 multi-agent frameworks with high human inter-annotator agreement on the 14-mode taxonomy."
    metric: "1,600+ traces, 7 frameworks, 150 expert-annotated traces (kappa = 0.88), 14 modes in 3 categories"
    source_url: "https://arxiv.org/abs/2503.13657"
    locator: "Abstract & MAST 14-failure-mode taxonomy"
edges:
  requires: []
  synergizes_with:
    - "p4-elg-intent-lineage"
    - "p6-researchgravity-harness"
  conflicts_with: []
  evolved_from: []
labs:
  - "mit-berkeley-academia"
tags:
  - "mast"
  - "failure-taxonomy"
  - "diagnostics"
  - "multi-agent-eval"
---

## Problem

Teams scaling multi-agent frameworks often attribute poor benchmark gains to weak base models when the dominant errors stem from role ambiguity, dropped context between peers, premature termination, or missing verification loops.

## Mechanism

MAST classifies every failed trace into 14 mutually actionable modes grouped under three structural layers:

1. System design issues: unclear specs, role disobedience, step repetition, and unawareness of termination conditions.
2. Inter-agent misalignment: reasoning-action mismatch, ignored peer input, withholding information, and premature consensus.
3. Task verification failures: incomplete verification, unverified artifact handoffs, and incorrect pass assertions.

## Tradeoffs & Failure Boundaries

MAST provides a retrospective classification backbone rather than an online prevention kernel. Its LLM-as-a-Judge annotator accelerates triage, yet high-stakes deployments should pair it with causal lineage monitors (`p4-elg-intent-lineage`) and deterministic test gates.
