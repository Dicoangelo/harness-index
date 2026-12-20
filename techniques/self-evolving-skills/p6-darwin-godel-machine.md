---
id: "p6-darwin-godel-machine"
title: "Darwin Godel Machine (DGM)"
pillar: "P6"
category: "self-evolving-skills"
era: "2025-05"
evidence_tier: "T1"
verdict: "regime-dependent"
horizon_regimes:
  - "multi-day-autonomous"
optimizes:
  - "token-efficiency"
  - "loop-safety"
symptoms:
  - "circular-eval-overfit"
  - "intent-lineage-drift"
summary: "Replaces impractical formal proofs of net-beneficial self-modification with an open-ended archive of self-modifying coding agents evaluated empirically in sandboxes against coding benchmarks."
observations:
  - claim: "Maintains a branching tree archive of mutated coding agents, evolving better editing tools, context handling, and peer-review steps empirically."
    metric: "SWE-bench 20.0% -> 50.0%; Polyglot 14.2% -> 30.7% under sandboxed evolution"
    source_url: "https://arxiv.org/abs/2505.22954"
    locator: "Abstract & DGM archive evolution"
edges:
  requires: []
  synergizes_with:
    - "p6-verified-experience-shared-skills"
    - "p6-onus-guilty-until-proven"
    - "p6-reckless-self-improvement"
    - "p6-openevolve-oss"
  conflicts_with: []
  evolved_from: []
labs:
  - "mit-berkeley-academia"
tags:
  - "darwin-godel-machine"
  - "open-ended-evolution"
  - "self-modifying-agent"
  - "archive"
---

## Problem

Classical Godel Machines demand formal proofs that every self-modification increases expected future utility, an intractable requirement for real-world LLM coding agents. Yet greedy single-lineage self-editing gets trapped in local optima or breaks itself permanently.

## Mechanism

DGM keeps an open-ended branching archive of agent implementations:

1. Sample a stepping-stone agent from the archive (retaining diverse lineages, not only the top scorer).
2. Prompt the foundation model to patch its own harness source code (tools, memory windowing, review steps).
3. Validate the child agent empirically inside a sandboxed coding benchmark before appending it to the archive.

## Tradeoffs & Failure Boundaries

Empirical benchmark selection invites Goodharting and safety regressions once self-modifying agents touch oversight or test-harness code. Enforce immutable external sandboxes, frozen evaluation suites, and `p6-reckless-self-improvement` human checkpoints.
