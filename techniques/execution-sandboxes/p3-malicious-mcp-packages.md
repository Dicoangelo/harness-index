---
id: p3-malicious-mcp-packages
title: "Characterizing Malicious MCP Server Packages: Observable Signals and Security Scanner"
pillar: P3
category: execution-sandboxes
era: "2026-12"
evidence_tier: T2
verdict: necessary-at-frontier
horizon_regimes:
  - single-turn
  - multi-turn-session
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - oversight-fidelity
symptoms:
  - symlink-bypass
summary: "Analyzes 264 labeled Python MCP server packages across 86 code and metadata features and benchmarks Cisco MCP Scanner, MCP Shield, and Snyk Agent Scan, showing extreme recall-specificity trade-offs."
observations:
  - claim: "Characterizes observable discrimination signals across code, program relations, security rules, and model-visible metadata."
    metric: "264 packages (130 benign, 134 malicious), 86 features / 387 vars; 21 broad, 8 sensitivity-stable, 5 rare indicators"
    source_url: "https://arxiv.org/abs/2612.16868"
    locator: "Abstract (arXiv:2612.16868v1)"
  - claim: "Existing MCP scanners exhibit uneven coverage and extreme recall-specificity imbalances, failing to pinpoint exact attack sinks."
    metric: "Coverage 77.65%-96.97%; Cisco 100% rec / 0% spec, MCP Shield 3.05% rec, Snyk 71.76% rec / 25.97% spec"
    source_url: "https://arxiv.org/abs/2612.16868"
    locator: "Abstract (arXiv:2612.16868v1)"
edges:
  requires: []
  synergizes_with:
    - p3-snyk-agent-scan
    - p3-ai-hulud-pre-trust-hook-firewall
    - p3-sok-security-benchmarking
    - p3-meta-agents-rule-of-two
    - p4-covert-assistance
  conflicts_with: []
  evolved_from: []
labs:
  - independent-researchers
tags:
  - mcp
  - supply-chain
  - scanners
  - tool-poisoning
  - metadata
---

## Mechanism

Because MCP exposes both executable Python code and natural-language tool schemas ingested into LLM prompts, benign capabilities (subprocess, network, filesystem) overlap heavily with malicious payloads. Combining AST/relation analysis with model-visible metadata inspection surfaces durable multi-signal indicators while explicitly tracking scanner coverage gaps and uncertainty.

## Model-7 Operational Implications

Treat third-party MCP manifests and tool descriptions as untrusted executable attack surfaces. Automated scanners work best as pre-mount triage filters feeding human review and sandboxed Rule-of-Two permissions, never as binary safety proofs allowing unsandboxed credentials.

## Failure Modes & Gotchas

High-recall configurations collapsed to 0% specificity while low-noise scanners missed over 96% of malicious packages; even package-level alerts often missed the true execution sink. Dataset scope covers Python MCP packages only, leaving Node.js/binary servers and dynamic rug-pull updates uncovered.
