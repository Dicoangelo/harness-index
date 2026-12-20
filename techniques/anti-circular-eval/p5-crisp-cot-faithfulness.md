---
id: "p5-crisp-cot-faithfulness"
title: "CRISP: Intervention Validity Gates for CoT Faithfulness"
pillar: "P5"
category: "anti-circular-eval"
era: "2026-12"
evidence_tier: "T1"
verdict: "necessary-at-frontier"
horizon_regimes:
  - "single-turn"
  - "multi-turn-session"
optimizes:
  - "audit-verifiability"
  - "oversight-fidelity"
symptoms:
  - "circular-eval-overfit"
  - "no-cot-covert-reasoning"
summary: "Establishes replay-validity and intervention-validity preconditions before interpreting any modified-CoT faithfulness test, using style-matched perturbations to filter out truncation artifacts and weak edits."
observations:
  - claim: "Across 15 models and 9 benchmarks at a 128-token budget, over a third of pairs failed basic validity gates; expanding budget to 4,096 tokens cleared every re-decoded replay failure."
    metric: "30/135 fail replay, 26 more fail intervention at 128 tok; 22/22 pass replay at 4,096 tok"
    source_url: "https://arxiv.org/abs/2612.29399"
    locator: "Abstract & CRISP replay validity gate"
  - claim: "Failing intervention validity markedly understates measured reasoning sensitivity at minimal evaluator cost."
    metric: "Failing pairs flip 28% (effect 0.605) vs passing 55% (effect 0.746); cost: 1 replay + 3 eval calls/item"
    source_url: "https://arxiv.org/abs/2612.29399"
    locator: "Abstract"
edges:
  requires: []
  synergizes_with:
    - "p2-openai-monitoring-reasoning"
    - "p2-to-fool-a-judge-fool-yourself"
    - "p5-beyond-pooled-auc"
  conflicts_with: []
  evolved_from: []
labs:
  - "independent-researchers"
tags:
  - "crisp"
  - "cot-faithfulness"
  - "replay-validity"
  - "intervention"
---

## Problem

Researchers test chain-of-thought faithfulness by editing an agent's reasoning trace and checking if the final answer changes. Without baseline preconditions, small decoding budgets truncate answers and mimic unfaithfulness, while weak edits fail to change what the trace logically implies.

## Mechanism

Run CRISP (Controlled Reasoning Intervention with a Style-matched Perturbation) as a mandatory gate before quoting any faithfulness score:

1. Generate a semantics-preserving control edit and a targeted semantic perturbation matched in length and style.
2. Replay validity: verify teacher-forced replay of the unmodified chain reproduces the model's free-generation answer.
3. Intervention validity: verify the perturbation genuinely reduces an evaluator's ability to recover the original answer.
4. Normalize the accuracy drop by control accuracy above chance, yielding an interpretable `[0, 1]` scale.

## Tradeoffs & Failure Boundaries

Costs one teacher-forced condition plus three evaluator calls per item and catches answer-budget bugs cleanly (22 of 22 failures disappeared once budget rose from 128 to 4,096 tokens). Still cannot inspect non-linguistic latent computation invisible to the text chain.
