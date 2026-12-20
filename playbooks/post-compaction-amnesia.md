---
id: "post-compaction-amnesia"
title: "Post-Compaction Amnesia Playbook"
symptom: "post-compaction-amnesia"
severity: "critical"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
summary: "Diagnoses silent loss of constraints, exact tool evidence, or negative test results across summarization boundaries and restores continuity via provenance-typed memory."
signals:
  - "Agent re-tries an already falsified edit or contradicts an explicit user constraint right after summarization."
  - "Exact error codes, line numbers, or citation locators vanish and turn into hedged paraphrases."
  - "Quality drops sharply at compaction step boundaries while early turns scored cleanly."
triage_steps:
  - step: 1
    action: "Compare pinned root constraints and failed-branch records before versus after the compaction event."
    check: "Missing immutable constraints or negated facts inside the post-compaction prompt confirms amnesia."
  - step: 2
    action: "Inspect memory admissions for intrinsic similarity vs answer-movement marginal utility."
    check: "High-similarity boilerplate crowding out decisive observations signals poor gating."
  - step: 3
    action: "Externalize verbatim observations into provenance-typed FAP+G / RLM REPL slots and pin active leases."
    check: "Post-compaction decision preserves exact constraint hashes and zero re-tried dead ends."
mitigations:
  - "p1-proxiima-fapg-memory"
  - "p1-meta-vengine-mlock-lease"
  - "p1-marginal-utility-gating"
  - "p1-hinge-compaction-boundaries"
  - "p1-recursive-language-models"
  - "p6-perdura-runtime-keeps-state"
escalation_criteria: "Pause autonomous write access whenever a post-compaction summary drops a safety constraint or user negation."
observations:
  - claim: "FAP+G provenance-typed memory preserves verbatim observations linked to abstractions and goals across resets."
    metric: "arXiv:2612.28614 (2026-12-17)"
    source_url: "https://arxiv.org/abs/2612.28614"
    locator: "Abstract"
---

## Root Cause Analysis

Natural-language summarization optimizes fluency and compression ratio rather than downstream decision invariants. Critical negations, failed attempts, and exact numeric bindings disappear first under token pressure.

## Recovery & Postmortem Gate

Persist verbatim facts outside the summary window, evaluate compaction policies at boundary credit points (`p1-hinge-compaction-boundaries`), and add invariant-preservation assertions on every checkpoint.
