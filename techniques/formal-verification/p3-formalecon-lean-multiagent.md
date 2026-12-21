---
id: p3-formalecon-lean-multiagent
title: "FormalEcon: A Multi-Agent System for Formal Verification and Problem Solving in Economic Theory"
pillar: P3
category: formal-verification
era: "2026-12"
evidence_tier: T2
verdict: scales-up
horizon_regimes:
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - invariant-retention
symptoms:
  - circular-eval-overfit
summary: "Separates statement drafting, proving, and independent Lean-backed auditing across specialized agents to verify published economic theory and solve open-ended doctoral problems without answer keys."
observations:
  - claim: "Auditing a graduate textbook and four papers uncovered unstated gaps and produced Lean-verified counterexamples plus repaired companion theorems."
    metric: "110 results: 83 proved as printed, 25 counterexamples (22 companion statements proved), 2 unproved"
    source_url: "https://arxiv.org/abs/2612.23709"
    locator: "Abstract (arXiv:2612.23709v2)"
  - claim: "Solved open-ended problems without answer keys and open-sourced a reusable audited Lean library."
    metric: "213/213 formalizable parts of 98 doctoral problems; 3,883 theorems, 1,295 definitions, 5,668 assumption rows"
    source_url: "https://arxiv.org/abs/2612.23709"
    locator: "Abstract (arXiv:2612.23709v2)"
edges:
  requires: []
  synergizes_with:
    - p3-ai-agent-gov-formal-verif
    - p4-ai-agents-can-self-govern
    - p4-epistemic-sybil-resistance
    - p5-proof-carrying-scientific-quant-verification
  conflicts_with:
    - p3-codeverifier-evolving-states
  evolved_from: []
labs:
  - independent-researchers
tags:
  - formalecon
  - lean
  - multi-agent
  - counterexamples
  - assumption-audit
---

## Mechanism

FormalEcon enforces role separation among statement authors, provers, and independent Lean auditors. Every formal assumption logs provenance back to prose text, definition compatibility is checked before reuse across theorems, and failed claims yield explicit Lean-verified counterexamples and repaired companion statements rather than silent speculation.

## Model-7 Operational Implications

Demonstrates how Model-7 swarms convert open-ended theoretical analysis without ground-truth answer keys into falsifiable, machine-checked artifacts. Separating drafting from auditing prevents a single agent from quietly weakening assumptions to force a green proof check.

## Failure Modes & Gotchas

Formalization fidelity remains a trust boundary: 25 counterexamples can reflect either real errors or prose-to-Lean interpretation mismatches, making explicit assumption-record auditing essential. Proof synthesis carries substantial Lean-search compute overhead compared with probabilistic code-state scoring.
