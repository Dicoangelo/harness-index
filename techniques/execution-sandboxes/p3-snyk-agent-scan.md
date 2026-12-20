---
id: p3-snyk-agent-scan
title: "agent-scan (formerly mcp-scan): Security Scanner for MCP Servers and Agent Skills"
pillar: P3
category: execution-sandboxes
era: "2025-04"
evidence_tier: T3
verdict: regime-dependent
horizon_regimes:
  - single-turn
  - multi-turn-session
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - oversight-fidelity
symptoms:
  - symlink-bypass
summary: "Open-source security scanner (formerly mcp-scan) inspecting MCP server manifests, tool descriptions, and agent skills for prompt injection, tool poisoning, and toxic flow patterns."
observations:
  - claim: "Provides an open-source pre-flight scanner checking MCP tool descriptions, manifests, and skills for poisoning and toxic data flows."
    metric: "Open-source repository snyk/agent-scan (HTTP 200 verified)"
    source_url: "https://github.com/snyk/agent-scan"
    locator: "GitHub repository snyk/agent-scan"
  - claim: "Independent benchmark of 264 Python MCP packages measured Snyk Agent Scan recall and specificity trade-offs."
    metric: "71.76% recall and 25.97% specificity across labeled malicious/benign MCP set"
    source_url: "https://arxiv.org/abs/2612.16868"
    locator: "Abstract (arXiv:2612.16868v1)"
edges:
  requires: []
  synergizes_with:
    - p3-malicious-mcp-packages
    - p3-meta-agents-rule-of-two
    - p3-camel-prompt-injection-design
  conflicts_with: []
  evolved_from: []
labs:
  - independent-researchers
tags:
  - agent-scan
  - mcp-scan
  - tool-poisoning
  - static-scanner
  - pre-flight
---

## Mechanism

Before mounting external MCP servers or downloaded skill packs, agent-scan parses declared schemas, natural-language tool descriptions, and cross-tool data flows to flag hidden prompt-injection directives, shadowed tool definitions, and toxic source-to-sink combinations across configured servers.

## Model-7 Operational Implications

Acts as an accessible CI/CD pre-flight gate blocking obvious tool-poisoning packages from entering Model-7 agent harnesses. Pair scanner verdicts with runtime Rule-of-Two permissions and CaMeL capability enforcement so missed payloads remain contained.

## Failure Modes & Gotchas

At 71.76% recall and 25.97% specificity on empirical MCP corpora, roughly one in four malicious packages evades detection while benign developer tools trigger frequent false alerts. Scanners cannot substitute for sandboxing or guard against post-approval server rug pulls.
