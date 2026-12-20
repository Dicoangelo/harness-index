---
id: "p6-onus-guilty-until-proven"
title: "Onus: Guilty-Until-Proven Agent Package Mutation Gate"
pillar: "P6"
category: "self-evolving-skills"
era: "2026-12"
evidence_tier: "T2"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "audit-verifiability"
  - "oversight-fidelity"
  - "invariant-retention"
symptoms:
  - "circular-eval-overfit"
  - "intent-lineage-drift"
summary: "Treats every prompt, skill, tool-grant, or approval-gate mutation as guilty until proven better via pre-registered exact paired tests and intact negative controls, rejecting multi-vendor judge noise."
observations:
  - claim: "On 126 paired evaluations from an industrial chip-design platform, keeping best-scoring candidates accepts pure noise frequently whereas Onus slashes false acceptance sharply."
    metric: "Best-of-1/8 accepts noise 30%/58% vs Onus 0.07%/0.81%; +34 pt supported gain on layout targets"
    source_url: "https://arxiv.org/abs/2612.21080"
    locator: "Abstract & guilty-until-proven mutation gate"
  - claim: "Re-analysis of raw evaluation data showed most claimed improvements lacked sufficient discordant pairs for statistical significance."
    metric: "Only 1/12 reported gains confirmed; 9/12 rested on fewer than 6 differing pairs"
    source_url: "https://arxiv.org/abs/2612.21080"
    locator: "Abstract"
edges:
  requires:
    - "p5-benjamini-hochberg-fdr"
  synergizes_with:
    - "p6-verified-experience-shared-skills"
    - "p6-reckless-self-improvement"
    - "p5-beyond-pooled-auc"
  conflicts_with: []
  evolved_from:
    - "p6-darwin-godel-machine"
labs:
  - "independent-researchers"
tags:
  - "onus"
  - "paired-test"
  - "mutation-gate"
  - "anti-noise"
---

## Problem

API-only teams cannot update frontier model weights, so self-improvement mutates the agent package: prompts, skills, tool grants, and approval gates. Adopting whichever variant scores highest on a benchmark or satisfies an LLM judge routinely locks in pure sampling noise (up to 58% under best-of-8 selection).

## Mechanism

Invert the burden of proof so judges propose mutations while statistics decide retention:

1. Require at least two cross-vendor LLM judges to agree on a failure pattern before drafting a candidate package mutation.
2. Keep the candidate rejected unless its targeted regression flips fail-to-pass AND a pre-registered exact paired test clears significance on >= 6 discordant pairs.
3. Require all negative-control checks to stay green before merging the package update.

## Tradeoffs & Failure Boundaries

Onus intentionally yields conservative promotion velocity and admits no held-out claim beyond tested paired suites. It shines precisely where no cheap deterministic oracle exists for open-ended expert workflows.
