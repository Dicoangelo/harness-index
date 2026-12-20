---
id: p1-proxiima-fapg-memory
title: "Substrate Before Synthesis: Facts, Abstractions, Perspectives, and Goals as a Provenance-Typed Memory for Agent Continuity"
pillar: P1
category: context-compaction
era: "2026-12"
evidence_tier: T2
verdict: scales-up
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - invariant-retention
  - audit-verifiability
  - token-efficiency
symptoms:
  - post-compaction-amnesia
  - intent-lineage-drift
summary: "Separates immutable verbatim Facts from derived Abstractions, attributed Perspectives, and Goals (FAP+G) so agent memory survives model swaps, resets, and cascading retractions."
observations:
  - claim: "Retrieving 20 verbatim turns on LoCoMo beat supplying the full captioned transcript under the primary judge while cutting prompt length sharply."
    metric: "Haiku 5.5: 83.57% (20 turns, 2,274 tokens) vs 75.06% (full transcript, 40,620 tokens); judge choice shifted 2.0-8.4 pp"
    source_url: "https://arxiv.org/abs/2612.28614"
    locator: "Abstract (arXiv:2612.28614v1)"
  - claim: "Swapping to a stronger model over stored verbatim Facts lifted accuracy on both benchmarks without re-ingesting history, while summaries offered no reliable retrieval advantage."
    metric: "Sonnet 5.5 improved both LongMemEval-S & LoCoMo without re-ingestion; 26-item limit showed no summary routing lift"
    source_url: "https://arxiv.org/abs/2612.28614"
    locator: "Abstract (arXiv:2612.28614v1)"
  - claim: "Typed provenance links support cascading deletion, though residual leakage persisted in generated responses."
    metric: "BEMULA lite: 165/165 descendants retracted; judges still flagged 28 (Haiku) and 23 (Sonnet) of 69 disclosures"
    source_url: "https://arxiv.org/abs/2612.28614"
    locator: "Abstract (arXiv:2612.28614v1)"
edges:
  requires: []
  synergizes_with:
    - p1-self-induced-livelock
    - p1-meta-vengine-mlock-lease
    - p4-elg-intent-lineage
    - p4-epistemic-sybil-resistance
    - p6-researchgravity-harness
  conflicts_with:
    - p1-hinge-compaction-boundaries
    - p1-marginal-utility-gating
  evolved_from:
    - p1-memgpt-virtual-context
labs:
  - independent-researchers
tags:
  - fapg
  - typed-memory
  - verbatim-facts
  - provenance
  - retraction
---

## Mechanism

Proxiima enforces substrate before synthesis: raw observations are stored append-only as verbatim Facts, and every derived Abstraction, attributed Perspective, or Goal maintains explicit provenance edges back to its supporting Facts. Because raw Facts remain untouched, upgrading the reader model immediately improves recall and synthesis quality without re-running lossy ingestion pipelines, and deleting a retracted Fact deterministically cascades to every dependent Abstraction.

## Model-7 Operational Implications

This pattern replaces lossy transcript rolling with a typed provenance ledger that composes directly with cryptographic sealing and intent-lineage governance. When moving from current models to Model-7, retaining raw immutable Facts guarantees historical logs gain value rather than locking in old model summarization errors.

## Failure Modes & Gotchas

Even after removing all 165 listed descendants on BEMULA lite, residual model-level disclosures occurred in 23 to 28 of 69 eligible answers, showing structural retraction does not guarantee zero leakage. Judge disagreement shifted scores by 2.0 to 8.4 percentage points, and whether saving Perspectives and Goals helps decisions across resets remains open.
