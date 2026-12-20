---
id: "p6-anthropic-managed-agents"
title: "Anthropic Decoupled Managed Agents Interfaces"
pillar: "P6"
category: "managed-agent-runtimes"
era: "2026-04"
evidence_tier: "T3"
verdict: "scales-up"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
optimizes:
  - "audit-verifiability"
  - "loop-safety"
  - "invariant-retention"
symptoms:
  - "silent-livelock"
  - "symlink-bypass"
summary: "Separates production agent infrastructure into three virtualized interfaces: Session (append-only event log), Harness (model loop and tool router), and Sandbox (isolated execution container)."
observations:
  - claim: "Publishes Anthropic production architecture decoupling Session, Harness, and Sandbox behind stable virtualized interfaces so models, loops, and containers evolve independently."
    metric: "3-plane virtualized architecture disclosed 2026-04-08"
    source_url: "https://www.anthropic.com/research/managed-agents"
    locator: "Anthropic Engineering/Research (2026-04-08)"
edges:
  requires: []
  synergizes_with:
    - "p6-freehand-bitter-lesson"
    - "p6-perdura-runtime-keeps-state"
    - "p3-agents-tamper-own-traces"
    - "p2-transformer-circuits-nla"
  conflicts_with: []
  evolved_from: []
labs:
  - "anthropic"
tags:
  - "managed-agents"
  - "session-harness-sandbox"
  - "append-only"
  - "production-runtime"
---

## Problem

Monolithic agent runners tangle prompt loops, mutable conversation state, and shell execution inside one process. That coupling lets crashed loops corrupt transcripts, exposes host files to tool bugs, and forces risky rewrites whenever a new model generation arrives.

## Mechanism

Virtualize three orthogonal boundaries with explicit contracts:

1. Session: durable, append-only event log owned outside the execution container so agents cannot rewrite their own history.
2. Harness: stateless or lightly stateful loop calling the model, managing compaction/routing, and recovering cleanly from worker restarts.
3. Sandbox: disposable isolated container enforcing filesystem, secret, and network egress limits on every tool invocation.

## Tradeoffs & Failure Boundaries

Interface decoupling introduces RPC serialization latency and container-provisioning overhead versus local raw shell execution. In exchange, it delivers swap-safety across model upgrades, replayable audits, and clean blast-radius containment.
