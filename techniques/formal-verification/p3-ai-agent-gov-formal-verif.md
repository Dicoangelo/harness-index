---
id: p3-ai-agent-gov-formal-verif
title: "AI Agent Governance with Formal Verification"
pillar: P3
category: formal-verification
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - single-turn
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - invariant-retention
  - audit-verifiability
  - oversight-fidelity
symptoms:
  - intent-lineage-drift
  - symlink-bypass
summary: "Instantiates TAP (Trustworthy Agentic Plugin), compiling institutional SOPs written in Lean into differentially tested harness guards with machine-checked proofs covering every admitted tool call."
observations:
  - claim: "Mounted in DeepSeek-Harness, TAP achieves zero policy violations on held-out SOPBench tasks while substantially lifting compliant completion rates."
    metric: "100% constraint satisfaction on 680 tasks (7 domains); DeepSeek-V4.1-Flash 56.2%->85.2%, Qwen4-35B-A3B 56.5%->80.4%"
    source_url: "https://arxiv.org/abs/2612.19882"
    locator: "Abstract (arXiv:2612.19882v1)"
edges:
  requires: []
  synergizes_with:
    - p3-camel-prompt-injection-design
    - p3-meta-agents-rule-of-two
    - p4-ai-agents-can-self-govern
    - p4-elg-intent-lineage
    - p2-anthropic-dec2026-risk-updates
  conflicts_with: []
  evolved_from: []
labs:
  - independent-researchers
tags:
  - tap
  - lean
  - formal-governance
  - sopbench
  - pre-execution-guard
---

## Mechanism

Because stochastic LLM behavior cannot be proved safe, governance moves into the deterministic harness boundary. Institutions encode Standard Operating Procedures as formal Lean contracts. A coding agent synthesizes a guard plugin accompanied by a machine-checked proof that it accepts exactly compliant tool calls, then validates the translated runtime artifact via differential testing before intercepting every pre-execution tool call.

## Model-7 Operational Implications

Directly resolves the prompt-injection and jailbreak fragility of system-prompt policies for enterprise Model-7 deployments. Published formal statutes or SOP contracts yield machine-checkable compliance certificates verifiable independently by auditors regardless of which model drives the agent.

## Failure Modes & Gotchas

Formal proofs guarantee adherence strictly to the formalized Lean specification, not omitted prose nuance or real-world intent gaps. Translation errors between Lean and runtime plugins require rigorous differential testing, and rigid blocking guards can stall novel benign workflows if contract updates lag business operations.
