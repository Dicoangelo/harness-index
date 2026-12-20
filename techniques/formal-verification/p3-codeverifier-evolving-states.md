---
id: p3-codeverifier-evolving-states
title: "Generative Verification of Evolving Code States for Early Feedback and RL Rewards"
pillar: P3
category: formal-verification
era: "2026-12"
evidence_tier: T1
verdict: scales-up
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
optimizes:
  - token-efficiency
  - audit-verifiability
symptoms:
  - circular-eval-overfit
summary: "Trains a 9B generative verifier (CodeVerifier) over evolving code states (complete programs, partial edits, patches) to emit rationales, repair line regions, and verdicts before full test execution."
observations:
  - claim: "CodeVerifier beats size-matched prompting judges, near-scale scalar reward models, and its own 397B teacher at 9B parameters."
    metric: "+3.2 pts vs prompting judges, >+12 pts vs scalar RMs, beats 397B teacher at 9B scale"
    source_url: "https://arxiv.org/abs/2612.29253"
    locator: "Abstract (arXiv:2612.29253v1)"
  - claim: "One 9B state judgment substitutes for multiple execution test rounds and avoids slow tail latency on hard competitive problems."
    metric: "Matches 8 extra tests on LiveCodeBench residual errors; execution is 6.5x slower on hardest TACO slice (64-way parallel)"
    source_url: "https://arxiv.org/abs/2612.29253"
    locator: "Abstract (arXiv:2612.29253v1)"
edges:
  requires: []
  synergizes_with:
    - p5-apex-offline-rlvr
    - p5-gradient-geometry-reward-hacking
    - p6-onus-guilty-until-proven
  conflicts_with:
    - p3-cuverflo-verified-cuda
    - p3-formalecon-lean-multiagent
  evolved_from: []
labs:
  - independent-researchers
tags:
  - codeverifier
  - evolving-states
  - generative-verifier
  - rlvr
  - early-feedback
---

## Mechanism

A two-stage procedure projects execution outcomes and successful repair diffs into structured training targets containing three fields: natural-language rationale, repair-relevant line regions, and binary verdict. Separate field-wise optimization rewards accurate localization and judgment on partial edits that lack runnable entry points, turning intermediate coding transitions into dense RL and search signals.

## Model-7 Operational Implications

Shifts harness verification left from slow terminal test suites to fast per-edit screening on Model-7 coding loops, pruning broken patches before burning sandbox execution tails or frontier teacher tokens. Final merge gates should still run deterministic suites or formal proofs.

## Failure Modes & Gotchas

Learned generative verifiers remain probabilistic approximations, not sound proofs; optimizing policies heavily against CodeVerifier alone opens systematic reward-hacking directions. In high-consequence kernel or policy domains, learned state scoring conflicts with strict machine-checked verification standards.
