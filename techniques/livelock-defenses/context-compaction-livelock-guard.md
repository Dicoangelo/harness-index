---
id: context-compaction-livelock-guard
title: "Context Compaction Livelock Guard"
pillar: P1
category: livelock-defenses
era: "2026-12"
evidence_tier: T3
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
optimizes:
  - invariant-retention
  - loop-safety
symptoms:
  - silent-livelock
  - post-compaction-amnesia
summary: "Guards long-horizon agent loops against repeated compaction cycles that erase stop conditions and trap harnesses in unproductive tool retries."
proof_cmd: "node verify.mjs dist/api/v1/manifest.json"
proof_url: "https://github.com/Dicoangelo/harness-index"
observations:
  - claim: "Seed fixture specifying invariant-preserving compaction checkpoints and bounded retry leases across multi-turn sessions."
    metric: "Bounded lease enforcement (seed reference entry)"
    source_url: "https://github.com/Dicoangelo/meta-vengine"
    locator: "README.md, Runtime Leases"
edges:
  requires: []
  synergizes_with:
    - ed25519-jcs-merkle-seal
    - marchenko-pastur-spectral-radar
  conflicts_with: []
  evolved_from: []
labs:
  - metaventions-ai
tags:
  - seed
  - compaction
  - livelock
  - leases
---

## Problem

When an agent harness compresses conversation history repeatedly without pinning invariant constraints, the agent loses track of prior failed attempts and re-executes identical actions indefinitely.

## Mechanism

Pin immutable stop conditions, retry budgets, and active tool-lease tokens outside the compressible prompt buffer, and abort compaction cycles when state-progress entropy stops advancing.

## Tradeoffs & Failure Boundaries

Pinned invariant slots consume fixed context budget on every turn and require explicit schema maintenance as task plans evolve.
