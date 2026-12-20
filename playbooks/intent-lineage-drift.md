---
id: "intent-lineage-drift"
title: "Intent Lineage Drift Playbook"
symptom: "intent-lineage-drift"
severity: "high"
horizon_regimes:
  - "multi-agent-swarm"
  - "multi-day-autonomous"
summary: "Detects root-conditioned objective drift across multi-hop delegation trees where every child output looks locally valid relative to its immediate parent."
signals:
  - "Local sub-agent reviewers score intermediate outputs high while final deliverable violates root user constraints."
  - "Paraphrased task briefs accumulate subtle scope expansions, dropped prohibitions, or altered success criteria per hop."
  - "Agent traces show edited or missing delegation provenance links between root request and leaf execution."
triage_steps:
  - step: 1
    action: "Reconstruct the full directed delegation graph from root specification to leaf artifact using immutable logs."
    check: "Missing or overwritten hop records indicate trace tampering requiring external append-only logging."
  - step: 2
    action: "Evaluate root constraint predicates directly on leaf outputs rather than checking parent-to-child paraphrasing."
    check: "Run ELG two-round propagation; widening divergence scores across depth confirm cumulative intent drift."
  - step: 3
    action: "Inject immutable RFC 8785 root-intent contracts into leaf verification gates."
    check: "Confirm automated formal checks reject any leaf action breaching root prohibitions."
mitigations:
  - "p4-elg-intent-lineage"
  - "p4-mast-failure-taxonomy"
  - "p3-agents-tamper-own-traces"
  - "p3-ai-agent-gov-formal-verif"
  - "p1-proxiima-fapg-memory"
escalation_criteria: "Require human re-authorization when delegation depth exceeds 4 hops without formal root-predicate verification."
observations:
  - claim: "ELG achieves 86.8% AP on ILD-Bench compared with 70.5% for semantic-only and 77.6% for direct-parent context."
    metric: "+9.2 AP over direct-parent checks (arXiv:2612.22093)"
    source_url: "https://arxiv.org/abs/2612.22093"
    locator: "Abstract"
---

## Root Cause Analysis

Telephone-game paraphrasing across sub-agents sheds edge-case constraints silently while preserving fluent intermediate handoffs. Local evaluators never observe the dropped root clauses.

## Recovery & Postmortem Gate

Pin canonical root constraints outside mutable handoff prose and run lineage-wide divergence checks before committing final artifacts.
