---
id: p1-recursive-language-models
title: "Recursive Language Models"
pillar: P1
category: virtual-memory-paging
era: "2025-12"
evidence_tier: T1
verdict: scales-up
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
optimizes:
  - invariant-retention
  - token-efficiency
symptoms:
  - post-compaction-amnesia
  - silent-livelock
summary: "Stores arbitrarily long prompts inside an external REPL environment so a root model programmatically inspects, slices, and launches recursive sub-calls instead of stuffing flat attention windows."
observations:
  - claim: "RLMs process inputs far beyond native context windows and outperform frontier compaction and coding scaffolds on long-context tasks at comparable cost."
    metric: "Up to 2 orders of magnitude past context limit; GPT-5 median +26% vs compaction, +130% vs CodeAct, +13% vs Claude Code"
    source_url: "https://arxiv.org/abs/2512.24601"
    locator: "Abstract (arXiv:2512.24601v3)"
  - claim: "Post-training an 8B model specifically around the RLM paradigm narrows the gap to vanilla frontier models."
    metric: "RLM-Qwen3-8B +28.3% average over base Qwen3-8B across evaluated tasks"
    source_url: "https://arxiv.org/abs/2512.24601"
    locator: "Abstract (arXiv:2512.24601v3)"
edges:
  requires: []
  synergizes_with:
    - p1-self-induced-livelock
    - p1-proxiima-fapg-memory
    - p6-swelsp-symbol-indexed
    - p3-camel-prompt-injection-design
  conflicts_with: []
  evolved_from:
    - p1-memgpt-virtual-context
labs:
  - mit-berkeley-academia
tags:
  - rlm
  - repl
  - recursive-subcalls
  - long-context
  - external-memory
---

## Mechanism

Rather than passing megabytes of text into quadratic self-attention, the harness binds the prompt as a variable inside a sandboxed code execution REPL. The root LLM writes deterministic slicing, regex, or indexing code to inspect targeted snippets, then spawns recursive LLM sub-calls over decomposed chunks and aggregates structured outputs. Context becomes addressable program state instead of ephemeral prompt tokens.

## Model-7 Operational Implications

RLMs provide the core Model-7 scaling pattern for multi-million-token repositories, audit corpora, and multi-day transcripts without resorting to lossy summarization. Paired with capability-separated sub-calls and LSP symbol indexing, the root controller retains exact byte fidelity while keeping working memory compact.

## Failure Modes & Gotchas

Unbounded recursive sub-call depth introduces latency tails, runaway token bills, and injection propagation if untrusted prompt slices steer REPL code generation. Without strict step budgets, sandbox isolation, and recursion caps, an RLM can recreate compaction-like thrashing in Python memory instead of message history.
