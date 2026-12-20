---
id: p3-sok-security-benchmarking
title: "SoK: Security Benchmarking for Autonomous AI Agents"
pillar: P3
category: execution-sandboxes
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - oversight-fidelity
symptoms:
  - symlink-bypass
summary: "Systematizes 2022-2026 AI agent security benchmarks across offensive, defensive, and agentic tracks, exposing inverse scaling on prompt injection, measurement instability, and missing MCP/A2A testbeds."
observations:
  - claim: "Frontier agents exhibit a wide planning-to-execution gap on repository-scale PoC exploit tasks alongside inverse scaling under indirect prompt injection."
    metric: "<20% on deterministic repo-scale PoC exploits; stronger reasoning increases hijack susceptibility"
    source_url: "https://arxiv.org/abs/2612.06948"
    locator: "Abstract (arXiv:2612.06948v1)"
  - claim: "Unstandardized evaluation harnesses produce large attack-success variance and mask benign over-refusal rates."
    metric: "Up to 30% ASR variance from generation limits; omitted FRR masks up to 70% over-refusal"
    source_url: "https://arxiv.org/abs/2612.06948"
    locator: "Abstract (arXiv:2612.06948v1)"
edges:
  requires: []
  synergizes_with:
    - p3-malicious-mcp-packages
    - p4-collusion-is-a-game
    - p4-mast-failure-taxonomy
    - p3-camel-prompt-injection-design
  conflicts_with: []
  evolved_from: []
labs:
  - independent-researchers
tags:
  - sok
  - security-benchmarks
  - inverse-scaling
  - mcp
  - a2a
---

## Mechanism

Categorizes four years of benchmarks by threat model, emulated versus live infrastructure realism, duration, and outcome verification. Auditing metrics side by side isolates four systematic distortions: reasoning-to-execution gap, inverse scaling paradox (stronger instruction following worsens indirect injection compliance), generation-cap ASR variance and omitted False Refusal Rates, and cross-session memory plus steganographic multi-agent blind spots.

## Model-7 Operational Implications

Harness evaluations claiming Model-7 security readiness must standardize token/turn budgets, publish False Refusal Rates alongside Attack Success Rates, and deploy stateful MCP and A2A multi-protocol testbeds instead of stateless single-turn prompt suites.

## Failure Modes & Gotchas

Benchmark surveys snapshot rapidly shifting protocol stacks; emulated testbeds under-represent live race conditions and persistence channels, while single aggregate scores bury up to 30% configuration variance unless raw execution budgets are frozen.
