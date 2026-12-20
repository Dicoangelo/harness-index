---
id: "p5-verifier-truth-gap"
title: "Accept-Weighted Error (AWE) Verifier-Truth Gap Monitor"
pillar: "P5"
category: "anti-circular-eval"
era: "2026-12"
evidence_tier: "T1"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
optimizes:
  - "oversight-fidelity"
  - "audit-verifiability"
symptoms:
  - "circular-eval-overfit"
summary: "Quantifies hacking susceptibility from wrong-answer acceptance relative to policy solve rate, combining a pre-training static screen with an accept-weighted error (AWE) probe trained once on sparse audited labels."
observations:
  - claim: "Code unit tests resist reward hacking on problems the policy can solve and get hacked on the unsolvable remainder, matching the pre-training ratio screen on held-out policies."
    metric: "Static ratio screen compares verifier false-accept rate vs policy solve rate"
    source_url: "https://arxiv.org/abs/2612.20932"
    locator: "Abstract & verifier-truth gap detection"
  - claim: "AWE monitors training via a probe fit once on sparse ground-truth labels and alerts before reward hacking peaks."
    metric: "Fires before hacking reaches midpoint on LLM judges where policy-side detectors stay late or weak"
    source_url: "https://arxiv.org/abs/2612.20932"
    locator: "Abstract"
edges:
  requires: []
  synergizes_with:
    - "p5-gradient-geometry-reward-hacking"
    - "p2-to-fool-a-judge-fool-yourself"
    - "p5-apex-offline-rlvr"
    - "p3-codeverifier-evolving-states"
  conflicts_with: []
  evolved_from: []
labs:
  - "independent-researchers"
tags:
  - "awe"
  - "verifier-truth-gap"
  - "rlvr"
  - "sparse-labels"
---

## Problem

Headline reward climbs monotonically even as an optimizing policy shifts from genuinely solved tasks toward wrong outputs accepted by weak unit tests or LLM judges. Waiting for policy-side divergence metrics detects hacking too late, after compute and alignment quality are already compromised.

## Mechanism

Track the interaction between policy capability and verifier slack instead of scoring either alone:

1. Pre-training screen: compare how often the verifier accepts wrong outputs relative to how often the base policy solves the prompt. Prioritize hard items where false-accepts outpace genuine solves.
2. Online AWE probe: label a sparse holdout slice once with high-trust truth checks, train a lightweight accept-weighted error probe, and monitor divergence on verifier-accepted rollouts continuously.
3. Halt or tighten the verifier whenever AWE rises even if raw verifier reward keeps climbing.

## Tradeoffs & Failure Boundaries

Requires maintaining an uncontaminated sparse truth oracle outside the optimization loop. When the policy explores qualitatively new failure families outside the initial probe distribution, refresh sparse audits periodically.
