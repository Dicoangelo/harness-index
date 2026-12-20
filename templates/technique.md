---
id: example-technique-id
title: "Example Technique Title"
pillar: P1
category: context-compaction
era: "2026-12"
evidence_tier: T2
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
optimizes:
  - invariant-retention
  - loop-safety
symptoms:
  - post-compaction-amnesia
summary: "One to three concise sentences describing what the technique does, when it matters, and the core invariant it enforces."
proof_cmd: "node verify.mjs dist/api/v1/manifest.json"
proof_url: "https://github.com/Dicoangelo/harness-index"
observations:
  - claim: "Exact falsifiable claim grounded in the linked primary source."
    metric: "Quantitative delta, bound, or property from source."
    source_url: "https://arxiv.org/abs/0000.00000"
    locator: "Section 3.2, Table 1, p. 4"
edges:
  requires: []
  synergizes_with: []
  conflicts_with: []
  evolved_from: []
labs: []
tags:
  - frontier-harness
---

## Problem

Describe the concrete failure mode that emerges under long-horizon execution, multi-agent coordination, or Model-7 reasoning depth.

## Mechanism

Explain the algorithm, protocol, or runtime invariant clearly enough for a harness engineer to implement or audit it.

## Tradeoffs & Failure Boundaries

Note token overhead, latency, false-positive rates, or regimes where this technique breaks down.
