---
id: p1-prefix-cache-thrashing
title: "Prefix-Cache Thrashing: Stability Limits and Admission Control in LLM Agent Serving"
pillar: P1
category: virtual-memory-paging
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-agent-swarm
optimizes:
  - loop-safety
  - token-efficiency
symptoms:
  - silent-livelock
summary: "Proves that multi-turn agent serving under FCFS/LRU prefix caching collapses past an engine all-miss throughput threshold, and shows per-replica concurrency caps eliminate KV-cache thrashing."
observations:
  - claim: "A 1-minute burst of 200 multi-turn agent sessions triggers persistent KV-cache thrashing with almost no prefix hits until run end on SGLang and vLLM."
    metric: "30/30 initial 7B/8B runs, 8/8 A40 runs; 20.8x-35.4x median latency, 9.5x-25.9x uncached prefill tokens"
    source_url: "https://arxiv.org/abs/2612.29390"
    locator: "Abstract (arXiv:2612.29390v1)"
  - claim: "In an FCFS/LRU queueing model, the stability boundary equals all-miss capacity independent of hit cost, matching measured recovery."
    metric: "Recovery boundary at 1.0055x all-miss rate (CI [0.9709, 1.0371]) vs 1.019 predicted from deep-queue speed"
    source_url: "https://arxiv.org/abs/2612.29390"
    locator: "Abstract (arXiv:2612.29390v1)"
  - claim: "Pooled per-replica concurrency caps prevent collapse across replicas where load-aware escape routing cascades thrashing cluster-wide."
    metric: "Escape routing cascaded 400 sessions to 4/4 replicas (13.7x latency, 7.8x prefill) vs caps holding hits (3/3)"
    source_url: "https://arxiv.org/abs/2612.29390"
    locator: "Abstract (arXiv:2612.29390v1)"
edges:
  requires: []
  synergizes_with:
    - p1-cokv-page-ownership
    - p1-self-induced-livelock
    - p6-perdura-runtime-keeps-state
    - p6-anthropic-managed-agents
  conflicts_with: []
  evolved_from:
    - p1-memgpt-virtual-context
labs:
  - independent-researchers
tags:
  - kv-cache
  - admission-control
  - sglang
  - vllm
  - thrashing
---

## Mechanism

Multi-turn agents resend growing transcripts every turn and rely on GPU prefix caches to skip repeated prefill. Under FCFS scheduling with LRU eviction, once arrival rate crosses the engine cache-disabled (all-miss) service rate, active working sets exceed HBM capacity and each turn evicts another session prefix before its follow-up returns. The system locks into a metastable high-prefill state even after the surge passes. Bounding active concurrent sessions with a pool-sized cap (queueing, parking, or shedding excess sessions) keeps active prefixes resident and restores hit rates mid-overload.

## Model-7 Operational Implications

Swarm orchestrators launching hundreds of parallel Model-7 workers cannot treat inference endpoints as stateless elastic pools. Admission control with explicit per-replica concurrency ceilings must live in the harness scheduler, and load balancers must disable naive load-aware spillover routing across replicas unless each target replica enforces its own cache-preserving session cap.

## Failure Modes & Gotchas

Spreading the same 200-session burst across 10 or 30 minutes still collapsed throughput on A100 and A40 runs, proving gentle ramp-up is not an adequate safeguard. On multi-replica clusters, shedding and parking beat naive blocking for on-time goodput, but require durable harness checkpointing so parked sessions do not lose progress or expire upstream tool leases.
