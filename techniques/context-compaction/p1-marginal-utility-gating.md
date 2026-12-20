---
id: p1-marginal-utility-gating
title: "Marginal-Utility Gating: Context Engineering by Answer-Movement, Not Intrinsic Relevance"
pillar: P1
category: context-compaction
era: "2026-12"
evidence_tier: T2
verdict: regime-dependent
horizon_regimes:
  - single-turn
  - multi-turn-session
optimizes:
  - token-efficiency
  - invariant-retention
symptoms:
  - post-compaction-amnesia
summary: "Admits retrieved context passages only when they counterfactually move the model answer (influence), exposing reliability estimation under poisoned evidence as an unsolved problem."
observations:
  - claim: "Filtering context to answer-moving passages matches the best fixed policy on opposite medical QA regimes while shrinking final-answer context sharply."
    metric: "Within +/-0.05 of best fixed policy on MedQA & PubMedQA; retains 1.5%-8.4% of final context (Claude-family)"
    source_url: "https://arxiv.org/abs/2612.09200"
    locator: "Abstract (arXiv:2612.09200v2)"
  - claim: "Counterfactual influence passes can inflate total input tokens on smaller models and invert under adversarial passage poisoning."
    metric: "Total input 1.36x-1.48x with gpt-4o-mini; movement-benefit correlation crosses zero at poison rate rho* ~ 0.49"
    source_url: "https://arxiv.org/abs/2612.09200"
    locator: "Abstract (arXiv:2612.09200v2)"
edges:
  requires: []
  synergizes_with:
    - p5-beyond-pooled-auc
    - p6-researchgravity-harness
  conflicts_with:
    - p1-proxiima-fapg-memory
    - p1-meta-vengine-mlock-lease
  evolved_from: []
labs:
  - independent-researchers
tags:
  - mug
  - rag
  - counterfactual-gating
  - distractors
  - poisoning
---

## Mechanism

Embedding similarity measures topical overlap rather than decision impact. Marginal-Utility Gating (MUG) scores each candidate passage along two axes: influence (does removing or adding the passage change the candidate answer?) and reliability (should the moved answer be trusted?). Comparing baseline and perturbed predictions lets the harness drop passages that fail to move the answer before issuing the final synthesis pass, beating verbalized confidence and self-consistency gates.

## Model-7 Operational Implications

In high-distractor contexts, answer-movement gating trims final-stage attention clutter dramatically. However, because it drops non-moving items dynamically, it must never replace immutable working-set pinning or verbatim evidence logs: a silent safety constraint that does not alter a benign answer today may be critical on the next turn.

## Failure Modes & Gotchas

At poison rates approaching 0.49 (even under length-matched distractors), answer movement decouples from correctness, and none of the model-internal or supervised reliability estimators recovered the sign reliably. Running extra influence probes also increases total input cost by 1.36x to 1.48x on smaller answerers, eroding token savings.
