---
id: "p6-swelsp-symbol-indexed"
title: "SWELSP: Symbol-Indexed LSP Agent Navigation"
pillar: "P6"
category: "deterministic-offload"
era: "2026-12"
evidence_tier: "T2"
verdict: "scales-up"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
optimizes:
  - "token-efficiency"
  - "loop-safety"
  - "invariant-retention"
symptoms:
  - "silent-livelock"
  - "post-compaction-amnesia"
summary: "Attaches Language Server Protocol symbol identifiers directly to bash outputs so coding agents resolve definitions and references deterministically instead of burning context windows on iterative grep and windowed file reads."
observations:
  - claim: "SWELSP preserves task solve rate while slashing API cost by cutting intermediate text searches and windowed code reads, achieving lowest cost per resolved task versus Serena and AiderMap in OpenHands."
    metric: "10.1-21.3% lower API cost on SWE-bench Multilingual; 19.8-29.6% lower on SWE-QA"
    source_url: "https://arxiv.org/abs/2612.29124"
    locator: "Abstract & LSP navigation harness"
edges:
  requires: []
  synergizes_with:
    - "p1-keel-slm-harness"
    - "p6-freehand-bitter-lesson"
    - "p1-self-induced-livelock"
    - "p6-researchgravity-harness"
  conflicts_with: []
  evolved_from: []
labs:
  - "independent-researchers"
tags:
  - "swelsp"
  - "lsp"
  - "symbol-index"
  - "deterministic-offload"
---

## Problem

Text-based repository exploration (`grep`, `rg`, `sed`, repeated full-file reads) floods agent context windows with irrelevant line fragments and triggers premature compaction, a primary catalyst for self-induced livelock (`p1-self-induced-livelock`).

## Mechanism

Augment standard shell outputs inline with typed LSP symbol IDs instead of bolting on disconnected navigation tools that agents ignore:

1. Run a language server over the checked-out workspace with zero auxiliary LLM calls.
2. Annotate returned bash snippets with stable symbol handles for direct definition and reference lookups.
3. Let the agent jump straight to exact syntactic AST boundaries rather than scanning neighboring lines heuristically.

## Tradeoffs & Failure Boundaries

Requires working LSP toolchains per language (compilers, build flags, generated code), and dynamic runtime reflection or metaprogramming can leave reference graphs incomplete. Fall back to full-text search only for non-indexed config/docs.
