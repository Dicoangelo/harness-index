---
id: "p6-openevolve-oss"
title: "OpenEvolve: Open-Source Evolutionary Coding Framework"
pillar: "P6"
category: "self-evolving-skills"
era: "2025-05"
evidence_tier: "T3"
verdict: "scales-up"
horizon_regimes:
  - "multi-day-autonomous"
optimizes:
  - "token-efficiency"
  - "audit-verifiability"
symptoms:
  - "circular-eval-overfit"
summary: "Independent open-source implementation of AlphaEvolve-style LLM evolutionary optimization featuring island-based archive diversity and pluggable deterministic evaluators."
observations:
  - claim: "Provides reproducible open-source baseline for evolutionary coding agents with pluggable evaluators and island-based archive diversity."
    metric: "Public repository released 2025-05-15 (HTTP 200 verified)"
    source_url: "https://github.com/algorithmicsuperintelligence/openevolve"
    locator: "GitHub repository algorithmicsuperintelligence/openevolve"
edges:
  requires: []
  synergizes_with:
    - "p6-alphaevolve-discovery"
    - "p6-darwin-godel-machine"
    - "p5-verifier-truth-gap"
  conflicts_with: []
  evolved_from:
    - "p6-alphaevolve-discovery"
labs:
  - "independent-researchers"
tags:
  - "openevolve"
  - "oss"
  - "island-evolution"
  - "evaluator"
---

## Problem

Frontier evolutionary discovery systems like AlphaEvolve are proprietary, leaving independent engineers and researchers without a transparent testbed for auditing evolutionary prompt loops, archive diversity, and reward-hacking defenses.

## Mechanism

OpenEvolve exposes a modular Python architecture with three pluggable surfaces:

1. Diff-based LLM mutation generators targeting marked code regions.
2. Island-based evolutionary archives (MAP-Elites style diversity preservation) mitigating premature collapse onto a single variant.
3. User-supplied evaluator hooks returning exact verification status and multi-objective fitness scores.

## Tradeoffs & Failure Boundaries

Island selection and evaluator sandboxing remain only as safe as the caller's isolation boundary. Run untrusted mutated code exclusively inside ephemeral containers (`p6-anthropic-managed-agents`) and guard evaluator design with `p5-verifier-truth-gap`.
