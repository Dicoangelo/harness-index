---
id: "p6-verified-experience-shared-skills"
title: "S-Code Verified Experience & Shared Skills"
pillar: "P6"
category: "self-evolving-skills"
era: "2026-12"
evidence_tier: "T2"
verdict: "scales-up"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "token-efficiency"
  - "invariant-retention"
  - "audit-verifiability"
symptoms:
  - "circular-eval-overfit"
  - "post-compaction-amnesia"
summary: "Compiles passing post-edit repairs into reusable Experiences while keeping weights frozen, requiring independent approval from two non-publisher evaluators before promoting any shared Skill across agent teams."
observations:
  - claim: "Verified Experiences improved task success over no memory and summary memory across recurring coding and terminal suites while cutting model calls per solve."
    metric: "+10.6 and +12.0 pp over no memory (Holm-corrected); 22-23% fewer model calls per solved task"
    source_url: "https://arxiv.org/abs/2612.07455"
    locator: "Abstract & S-Code Verified Experience layer"
  - claim: "Cross-agent publication enforces quorum verification requiring two independent evaluators other than the publisher to confirm qualifying results."
    metric: "2 non-publisher evaluator gate before team-wide Skill promotion"
    source_url: "https://arxiv.org/abs/2612.07455"
    locator: "Abstract"
edges:
  requires:
    - "p3-snyk-agent-scan"
  synergizes_with:
    - "p6-onus-guilty-until-proven"
    - "p5-shumailov-model-collapse-nature"
    - "p6-researchgravity-harness"
  conflicts_with: []
  evolved_from:
    - "p6-darwin-godel-machine"
labs:
  - "independent-researchers"
tags:
  - "s-code"
  - "verified-experience"
  - "shared-skills"
  - "quorum-gate"
---

## Problem

Fresh coding-agent sessions repeatedly rediscover the same repository gotchas, while naive summary-memory banks contaminate future runs with unverified hallucinations or brittle one-off hacks.

## Mechanism

S-Code freezes base weights and agent harness code, evolving only a gated library of compact lessons:

1. Trigger distillation only when a previously failing deterministic check flips to passing after an edit, capturing a short candidate Experience.
2. Admit local Experiences only after verification approval, beating raw summary memories built from identical traces.
3. Promote a Skill to the shared team registry only once two independent evaluators distinct from the publisher reproduce qualifying pass results.

## Tradeoffs & Failure Boundaries

Gains concentrate strongly on recurring procedures sharing structural similarity with the source repair and shrink on unrelated benchmarks. Still scan shared Skill files for prompt injection and toxic tool descriptions before loading (`p3-snyk-agent-scan`).
