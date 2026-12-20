---
id: "p6-perdura-runtime-keeps-state"
title: "Perdura: Policy-Runtime State Separation"
pillar: "P6"
category: "managed-agent-runtimes"
era: "2026-12"
evidence_tier: "T2"
verdict: "scales-up"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
optimizes:
  - "invariant-retention"
  - "token-efficiency"
  - "loop-safety"
symptoms:
  - "post-compaction-amnesia"
  - "silent-livelock"
summary: "Separates decision-making (the model) from structured state maintenance (the CodeAct runtime), projecting live program state directly into context so agents survive mid-task kills without re-deriving truth from raw transcripts."
observations:
  - claim: "Perdura sits on the score-cost Pareto frontier against four widely used harnesses across nearly all evaluated settings and resumes killed runs from stored runtime state."
    metric: "Pareto-optimal in 7/8 settings; removing state layer costs 11-38% more tokens at comparable score"
    source_url: "https://arxiv.org/abs/2612.05288"
    locator: "Abstract & runtime-state separation"
edges:
  requires: []
  synergizes_with:
    - "p6-freehand-bitter-lesson"
    - "p6-anthropic-managed-agents"
    - "p1-meta-vengine-mlock-lease"
    - "p1-proxiima-fapg-memory"
  conflicts_with: []
  evolved_from:
    - "p1-memgpt-virtual-context"
labs:
  - "independent-researchers"
tags:
  - "perdura"
  - "codeact"
  - "runtime-state"
  - "crash-recovery"
---

## Problem

Conventional agent loops append raw tool stdout/stderr to a growing transcript and force the model to infer what variables, files, processes, and invariants hold right now at every step. Across long sessions or process restarts, this wastes tokens and breeds stale-state bugs.

## Mechanism

Perdura exploits the fact that CodeAct actions execute inside a running program whose live state can be serialized directly:

1. Maintain structured runtime state (active bindings, mutated files, process tables, completed checks) outside the LLM context window.
2. Render a concise, fresh projection of current state before each decision call instead of replaying stale transcript fragments.
3. Checkpoint state durably after actions so killed workers resume deterministically without duplicating work.

## Tradeoffs & Failure Boundaries

Works cleanly when actions map to serializable program/workspace state; external side effects (emails, cloud API mutations) still require explicit idempotency keys and receipt logs outside local runtime memory.
