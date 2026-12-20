---
id: "silent-livelock"
title: "Silent Livelock Recovery Playbook"
symptom: "silent-livelock"
severity: "critical"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
summary: "Detects and halts self-induced compaction-retry loops and prefix-cache thrashing where an agent burns tokens continuously while making zero durable state progress."
signals:
  - "Repeated reads of identical file paths or symbol ranges immediately after each context compaction."
  - "KV prefix-cache hit rate collapses abruptly during multi-agent bursts while latency exceeds all-miss baselines."
  - "Token spend climbs steadily across epochs while workspace git diff or task-state digest remains unchanged."
triage_steps:
  - step: 1
    action: "Diff the state hash and accessed-file set across the last three compaction cycles."
    check: "Identical state digest with >= 2 repeated reads of previously visited files confirms compaction livelock."
  - step: 2
    action: "Inspect serving-plane prefix-cache hit rate and active request concurrency."
    check: "Sudden KV hit-rate cliff accompanied by queueing confirms FCFS cache thrashing rather than model stalling."
  - step: 3
    action: "Pin the active working set and stop condition inside an external lease outside the summary buffer."
    check: "Verify compaction cannot drop leased invariants and confirm SIGTHRASH v2 halts duplicate loops."
mitigations:
  - "p1-self-induced-livelock"
  - "p1-meta-vengine-mlock-lease"
  - "p1-prefix-cache-thrashing"
  - "p6-swelsp-symbol-indexed"
  - "p6-perdura-runtime-keeps-state"
escalation_criteria: "Halt unattended execution after three consecutive compaction epochs with identical workspace state digests."
observations:
  - claim: "Lossy transcript compaction drops still-needed files, forcing re-reads that trigger further compactions and trap agents in self-induced livelock."
    metric: "arXiv:2612.29384 (2026-12-17)"
    source_url: "https://arxiv.org/abs/2612.29384"
    locator: "Abstract"
  - claim: "A 1-minute concurrency surge on SGLang/vLLM above cache-disabled throughput collapses KV hit rates and triggers thrashing."
    metric: "arXiv:2612.29390 (2026-12-17)"
    source_url: "https://arxiv.org/abs/2612.29390"
    locator: "Abstract"
---

## Root Cause Analysis

Two distinct mechanisms trigger silent livelock: harness-level lossy compaction evicts active file evidence so the policy re-reads files endlessly, and serving-level FCFS scheduling overloads KV prefix caches until every turn thrashes.

## Recovery & Postmortem Gate

Add the triggering file-read sequence to deterministic SIGTHRASH regression tests, attach LSP symbol handles (`p6-swelsp-symbol-indexed`) to cut redundant reads, and enforce admission control before re-enabling parallel swarms.
