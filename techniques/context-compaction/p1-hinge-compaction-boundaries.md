---
id: p1-hinge-compaction-boundaries
title: "Hinge: Learning Efficient Long-Horizon Software Agents from Compaction Boundaries"
pillar: P1
category: context-compaction
era: "2026-12"
evidence_tier: T2
verdict: scales-up
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
optimizes:
  - token-efficiency
  - invariant-retention
symptoms:
  - post-compaction-amnesia
summary: "Uses context compaction boundaries as branching checkpoints to sample alternative continuations from a shared pre-compaction state, separating history credit from downstream decision credit during RL."
observations:
  - claim: "With Qwen3.5-9B and a 64k working context, Hinge outperforms CompactionRL (PPO) and GRPO across three software-engineering benchmarks."
    metric: "37.66% SWE-rebench, 52.40% SWE-bench Verified, 36.80% SWE-bench Multilingual"
    source_url: "https://arxiv.org/abs/2612.23859"
    locator: "Abstract (arXiv:2612.23859v2)"
  - claim: "Localizing credit at compaction boundaries cuts environment interactions and generated tokens on commonly solved tasks."
    metric: "30.7%-39.1% fewer environment actions and 7.6%-21.7% fewer generated tokens vs GRPO"
    source_url: "https://arxiv.org/abs/2612.23859"
    locator: "Abstract (arXiv:2612.23859v2)"
edges:
  requires: []
  synergizes_with:
    - p1-self-induced-livelock
    - p1-meta-vengine-mlock-lease
    - p5-apex-offline-rlvr
    - p6-verified-experience-shared-skills
  conflicts_with:
    - p1-proxiima-fapg-memory
  evolved_from:
    - p1-memgpt-virtual-context
labs:
  - independent-researchers
tags:
  - hinge
  - rl
  - credit-assignment
  - compaction-boundary
  - swe-agent
---

## Mechanism

Sparse terminal pass/fail rewards conflate the quality of pre-compaction history and summary construction with post-compaction tool choices. Hinge freezes the trajectory state at compaction boundaries and branches multiple candidate continuations from the same pre-compaction snapshot. Contrasting outcomes across sibling branches isolates post-compaction decision credit and penalizes bloated action counts locally rather than uniformly across the whole episode.

## Model-7 Operational Implications

Even without retraining weights, treating compaction boundaries as snapshottable, replayable audit points lets harnesses run counterfactual evaluations of summarizers and lease policies. For RL-trained Model-7 agents, branching credit assignment directly rewards preserving actionable facts across resets.

## Failure Modes & Gotchas

Results are reported on a 9B model with a 64k context window; transfer to frontier-scale latent reasoning models remains untested. If compaction itself drops a critical invariant identically across all sampled branches, relative advantage estimation cannot recover the missing evidence. It also assumes lossless environment snapshotting, which is costly for stateful external side effects.
