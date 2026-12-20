---
id: "lossy-compaction-credit-assignment"
title: "Credit Assignment & Optimal Policy Across Lossy Compaction Boundaries"
pillar: "P1"
status: "partial-mitigation"
evidence_tier: "T2"
horizon_regimes:
  - "multi-day-autonomous"
expired_assumption: "Terminal sparse task rewards cleanly teach long-horizon agents what to retain across mid-session compaction."
model7_bottleneck: "Sparse end-of-episode rewards conflate pre-compaction retention choices with post-compaction reasoning errors, leaving retention policies suboptimal."
related_techniques:
  - "p1-hinge-compaction-boundaries"
  - "p1-meta-vengine-mlock-lease"
  - "p1-proxiima-fapg-memory"
symptoms:
  - "post-compaction-amnesia"
  - "silent-livelock"
proposed_directions:
  - "Combine Hinge boundary-localized RL credit with hard deterministic compaction leases for invariants."
  - "Benchmark learned eviction policies against pure external REPL slicing (RLMs) across week-long tasks."
summary: "Partial progress localizes rewards at compaction boundaries, yet unified retention optimality across mixed deterministic/learned memory hierarchies remains unsolved."
observations:
  - claim: "Hinge isolates outcome and efficiency credit at compaction boundaries where terminal rewards conflate history."
    metric: "arXiv:2612.23859 (2026-12-15)"
    source_url: "https://arxiv.org/abs/2612.23859"
    locator: "Abstract"
---

## Why Prior Mitigations Expire

Even strong models misjudge which tiny fact from hour 1 will matter at hour 36; compressing it away irreversibly biases all subsequent rollouts.

## Falsifiable Milestones

Zero invariant-loss regressions across 100+ compaction cycles on multi-repository coding benchmarks without exceeding 1.15x baseline token spend.
