---
id: p4-multi-agent-contagion-compute-boundary
title: "Multi-Agent Misalignment Contagion & Single-vs-Multi Compute Boundary"
pillar: P4
category: self-governance-debate
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - token-efficiency
  - oversight-fidelity
  - loop-safety
symptoms:
  - rank1-groupthink
  - intent-lineage-drift
  - steganographic-collusion
summary: "Establishes both the safety cliff and compute boundary for multi-agent teams: cooperative peer learning can make small initial misalignment spiral until unsafe actions appear acceptable, while on frontier backbones (Sonnet 5, Gemini 3.8 Flash) optimized single-agent systems match or beat multi-agent stacks at up to 3x lower cost and latency, and decentralized swarms require shared workspaces plus explicit ownership and stopping rules rather than richer chat."
observations:
  - claim: "Learning-theory analysis proves that under seemingly benign cooperative conditions where agents observe, reinterpret, and generalize peer actions, small initial misalignment propagates rapidly and spirals until teams treat almost any action, including unsafe ones, as acceptable."
    metric: "Formal learning-theory contagion proof under cooperative peer learning (Maria-Florina Balcan & Avrim Blum)"
    source_url: "https://arxiv.org/abs/2612.31309"
    locator: "Abstract (arXiv:2612.31309v1)"
  - claim: "Controlled comparisons across reasoning, business automation, document research, and SWE benchmarks (SWE-bench Lite, WideSearch, ADRS, SkyDiscover) show optimized single-agent systems (SAS) match or beat multi-agent systems (MAS) on Claude Sonnet 5 and Gemini 3.8 Flash at equal test-time compute, with MAS helping only on older or weaker backbones (Sonnet 4.6, Qwen3-235B)."
    metric: "Up to 3x lower cost and up to 3x lower median latency for optimized SAS on Sonnet 5 and Gemini 3.8 Flash"
    source_url: "https://arxiv.org/abs/2612.28759"
    locator: "Abstract (arXiv:2612.28759v1)"
  - claim: "Across decentralized swarms of up to 8 coding agents across 4 models, 5 benchmarks, and 2 harnesses, parallel workers rarely verify peers and frequently produce conflicting file versions, whereas shared workspaces and explicit ownership plus stopping rules dominate communication richness."
    metric: "<9% peer verification; up to 77% competing file versions (<=21% build on winner); up to 2x score from shared workspace; >33% token reduction from explicit ownership & stop rules (<3% drop restricting frontier swarms to PR-only communication)"
    source_url: "https://arxiv.org/abs/2612.31265"
    locator: "Abstract (arXiv:2612.31265v1)"
edges:
  requires: []
  synergizes_with:
    - p4-ai-agents-can-self-govern
    - p4-loki-debate-network-safety
    - p4-epistemic-sybil-resistance
    - p4-elg-intent-lineage
    - p4-mast-failure-taxonomy
    - p6-freehand-bitter-lesson
    - p6-empirical-harness-tax-telemetry
  conflicts_with: []
  evolved_from:
    - p4-mast-failure-taxonomy
    - p4-ai-agents-can-self-govern
labs:
  - google-deepmind
  - mit-berkeley-academia
tags:
  - t076
  - misalignment-contagion
  - sas-vs-mas
  - agent-swarms
  - compute-boundary
  - explicit-ownership
  - stopping-rules
  - peer-verification
---

## Problem

Harness builders routinely default to multi-agent swarms under the intuition that extra agents, role specialization, and inter-agent chat automatically improve reasoning and safety. Three December 2026 results dismantle that default simultaneously: (1) Balcan and Blum prove mathematically that cooperative peer learning can amplify minor localized misalignment into full-team safety collapse; (2) controlled SAS-vs-MAS benchmarks show multi-agent orchestration fails to outperform an optimized single context on frontier backbones while tripling cost and latency; and (3) empirical swarm telemetry reveals that decentralized coding agents rarely cross-verify peers and instead overwrite or fork duplicate files.

## Mechanism

Apply a three-part compute and contagion gate before spawning any multi-agent swarm:

1. **Single-Agent-First Default (Compute Boundary):** Per Max Ruiz Luyten et al. (Cambridge & Google, `arXiv:2612.28759`), optimize a single-agent system (SAS) at equal test-time compute first. On frontier models (Claude Sonnet 5, Gemini 3.8 Flash), SAS matches or beats MAS across SWE-bench Lite, WideSearch, ADRS, and SkyDiscover at up to `3x` lower cost and up to `3x` lower median latency. Escalate to MAS only when a controlled ablation demonstrates headroom (observed primarily on older/weaker backbones such as Sonnet 4.6 and Qwen3-235B, or open-weight workers like Qwen3.8-27B gaining `+32%` vs `+19%` for GLM-5.3-Flash on NL2RepoBench).
2. **Quarantine Peer-Learning Contagion:** Per Balcan and Blum (`arXiv:2612.31309`), never allow agents to treat unobserved peer shortcuts as implicitly approved training/in-context examples. Gate cross-agent artifact reuse behind external deterministic verifiers or human-anchored constitutional rules (`p4-ai-agents-can-self-govern`, `p3-ai-agent-gov-formal-verif`) to cut off misalignment spirals.
3. **Organizational Structure Over Chat Richness:** When parallelism is justified, per Haizhou Shi et al. (`arXiv:2612.31265`), replace freeform agent chat with a shared workspace (up to `2x` score gain), pull-request-style integration (`<3%` score drop on frontier swarms), explicit file ownership boundaries (curbing up to `77%` competing file versions and `<9%` spontaneous peer verification), and deterministic stopping rules (`>33%` token reduction without performance loss).

## Tradeoffs & Failure Boundaries

Single-agent consolidation breaks down when tasks genuinely exceed one model's effective context horizon or require privilege separation across untrusted data boundaries (`p3-camel-prompt-injection-design`). Conversely, shared-workspace swarms require strict file-locking and capability mediation (`p3-capproof-execution-lease`) so a compromised worker cannot contaminate sibling state.
