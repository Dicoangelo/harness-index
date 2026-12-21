---
id: p3-camel-prompt-injection-design
title: "Defeating Prompt Injections by Design"
pillar: P3
category: execution-sandboxes
era: "2025-03"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - single-turn
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - invariant-retention
  - oversight-fidelity
symptoms:
  - symlink-bypass
summary: "Separates a privileged planner LLM from a quarantined data-parsing LLM and enforces capability-based data-flow policies at tool call boundaries to defeat prompt injection architecturally."
observations:
  - claim: "CaMeL preserves most utility on AgentDojo while enforcing provable control-flow and capability security against untrusted data."
    metric: "77% tasks solved with provable security vs 84% undefended on AgentDojo"
    source_url: "https://arxiv.org/abs/2503.18813"
    locator: "Abstract (arXiv:2503.18813v2)"
edges:
  requires: []
  synergizes_with:
    - p3-meta-agents-rule-of-two
    - p3-ai-agent-gov-formal-verif
    - p2-redwood-ai-control
    - p1-recursive-language-models
    - p3-capproof-execution-lease
  conflicts_with: []
  evolved_from: []
labs:
  - google-deepmind
tags:
  - camel
  - dual-llm
  - capability-security
  - prompt-injection
  - data-flow
---

## Mechanism

A Privileged LLM compiles explicit control and data-flow logic solely from the trusted user query before reading untrusted tool outputs. Untrusted inputs go exclusively to a Quarantined LLM constrained to structured schema extraction with no tool access. Capability tags travel alongside every value so a deterministic policy engine blocks unauthorized exfiltration or privileged parameter steering at tool-call time.

## Model-7 Operational Implications

Defeats the inverse scaling paradox where stronger instruction-following models become more vulnerable to indirect prompt injection: even a totally hijacked quarantined parser cannot redirect program control flow or bypass capability policies. This is the cleanest architectural baseline for Model-7 tool runtimes.

## Failure Modes & Gotchas

Dual-LLM separation incurs a modest utility drop (84% to 77% on AgentDojo) on open-ended tasks where legitimate next actions depend dynamically on untrusted file contents. Policies remain only as accurate as the user-authored capability rules, and covert side channels through typed output fields require strict schema bounds.
