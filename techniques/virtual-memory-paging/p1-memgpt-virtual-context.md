---
id: p1-memgpt-virtual-context
title: "MemGPT: Towards LLMs as Operating Systems"
pillar: P1
category: virtual-memory-paging
era: "2023-10"
evidence_tier: T1
verdict: regime-dependent
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
optimizes:
  - invariant-retention
  - token-efficiency
symptoms:
  - post-compaction-amnesia
summary: "Establishes the OS-inspired virtual context paradigm tiering fixed-size main context against external recall and archival storage via explicit model-triggered paging interrupts."
observations:
  - claim: "Hierarchical memory tiering and control-flow interrupts let fixed-window LLMs analyze documents beyond window limits and sustain multi-session chat."
    metric: "Qualitative evaluation on multi-session chat and unbounded document analysis (memgpt.ai release)"
    source_url: "https://arxiv.org/abs/2310.08560"
    locator: "Abstract (arXiv:2310.08560v2)"
edges:
  requires: []
  synergizes_with:
    - p1-proxiima-fapg-memory
    - p6-perdura-runtime-keeps-state
  conflicts_with: []
  evolved_from: []
labs:
  - mit-berkeley-academia
tags:
  - memgpt
  - virtual-context
  - paging
  - memory-hierarchy
  - foundational
---

## Mechanism

Borrowing from operating-system virtual memory, MemGPT splits state into a bounded main context (system instructions, working core memory, recent queue) and unbounded external storage (recall history and archival store). The model invokes explicit paging tool calls to search, insert, evict, and fetch pages, with an interrupt loop returning control between consecutive memory operations and user messages.

## Model-7 Operational Implications

MemGPT remains the conceptual ancestor of modern KV page ownership, RLM external environments, and typed provenance stores. At Model-7 scale, its model-driven eviction policy must be hardened with deterministic harness invariants and compaction leases so the model cannot accidentally page out stop conditions or active file handles.

## Failure Modes & Gotchas

Delegating eviction and paging decisions entirely to stochastic tool calls leaves systems vulnerable to silent amnesia, redundant search loops, and prompt-injected memory poisoning. Naive rolling FIFO eviction inside the working queue directly reproduces the failure surface later formalized as self-induced compaction livelock.
