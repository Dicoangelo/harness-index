---
id: p3-meta-agents-rule-of-two
title: "Practical AI Agent Security: Agents Rule of Two"
pillar: P3
category: execution-sandboxes
era: "2025-10"
evidence_tier: T3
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
summary: "Mandates that no autonomous agent session may simultaneously hold untrusted input processing, sensitive data access, and state-changing or external communication capabilities."
observations:
  - claim: "Meta AI Security defines the Rule of Two invariant capping concurrent session authority at two of three high-risk capability legs."
    metric: "At most 2 of {A: untrusted input, B: sensitive access, C: state change / external comms} per session"
    source_url: "https://ai.meta.com/blog/practical-ai-agent-security/"
    locator: "Meta AI Security blog (2025-10-31)"
edges:
  requires: []
  synergizes_with:
    - p3-camel-prompt-injection-design
    - p3-ai-agent-gov-formal-verif
    - p3-malicious-mcp-packages
    - p3-snyk-agent-scan
  conflicts_with: []
  evolved_from: []
labs:
  - meta-fair
tags:
  - rule-of-two
  - least-privilege
  - sandbox
  - blast-radius
  - ci-cd
---

## Mechanism

An autonomous runtime audits every granted tool scope along three binary flags: (A) ingests untrusted external input, (B) reads sensitive secrets or private data, and (C) executes irreversible state changes or outbound network calls. Sessions requiring all three legs must either split into isolated stages separated by deterministic sanitization or insert explicit human approval between reading untrusted content and firing leg C.

## Model-7 Operational Implications

Provides a low-friction, immediately auditable invariant for CI/CD bots, MCP gateways, and Model-7 sandboxes. Unlike probabilistic injection classifiers, Rule-of-Two violations are statically decidable from tool-grant manifests before a single token executes.

## Failure Modes & Gotchas

Over-broad wrappers (e.g. a generic bash tool) implicitly collapse all three legs unless constrained by filesystem/network isolation. Splitting workflows across two agents without strict inter-agent data filtering can still leak secrets via covert assistance or steganographic relay.
