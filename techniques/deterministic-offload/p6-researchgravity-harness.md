---
id: "p6-researchgravity-harness"
title: "ResearchGravity: Sovereign FTS5 Research Memory & Compiler"
pillar: "P6"
category: "deterministic-offload"
era: "2026-12"
evidence_tier: "T2"
verdict: "scales-up"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "invariant-retention"
  - "token-efficiency"
  - "audit-verifiability"
symptoms:
  - "post-compaction-amnesia"
  - "circular-eval-overfit"
summary: "Open-source local-first research memory and frontier scout combining SQLite FTS5 indexing, citation verification, Universal Cognitive Wallet context capture, and harness-compiler telemetry."
proof_cmd: "curl -fsSL https://api.github.com/repos/Dicoangelo/ResearchGravity | python3 -c \"import sys,json; r=json.load(sys.stdin); print(r['full_name'], r['default_branch'], r['pushed_at'])\""
proof_url: "https://github.com/Dicoangelo/ResearchGravity"
observations:
  - claim: "Maintains local-first SQLite FTS5 indexing, live citation verification, UCW context capture, and harness-compiler telemetry across primary technical sources."
    metric: "Public repository live HTTP 200 (default branch verifiable via GitHub API)"
    source_url: "https://github.com/Dicoangelo/ResearchGravity"
    locator: "GitHub repository Dicoangelo/ResearchGravity"
edges:
  requires: []
  synergizes_with:
    - "p1-proxiima-fapg-memory"
    - "p6-swelsp-symbol-indexed"
    - "p5-frontier-alpha-v200"
    - "p4-mast-failure-taxonomy"
  conflicts_with: []
  evolved_from:
    - "p1-memgpt-virtual-context"
labs:
  - "metaventions-ai"
tags:
  - "researchgravity"
  - "sqlite-fts5"
  - "ucw"
  - "citation-verification"
---

## Problem

Long-horizon engineering and research agents lose verified citations across sessions, hallucinate stale preprints, and re-scrape primary documentation repeatedly when context compacts.

## Mechanism

ResearchGravity offloads durable literature recall and verification to a local deterministic substrate:

1. Index primary papers, repos, and session records inside a local SQLite FTS5 store yielding sub-millisecond deterministic lookup.
2. Verify external arXiv IDs and repository URLs against live APIs before admitting findings into active synthesis.
3. Capture cross-session Universal Cognitive Wallet (UCW) context and harness telemetry so subsequent agent runs inherit grounded pointers instead of lossy prose summaries.

## Tradeoffs & Failure Boundaries

Local-first indexing eliminates vendor lock-in and cloud leakage, yet requires periodic live re-verification against upstream APIs so retracted or amended papers do not remain cached as settled claims.
