---
id: p1-cokv-page-ownership
title: "CoKV: Accelerating Multi-Agent Serving with KV Page Ownership"
pillar: P1
category: virtual-memory-paging
era: "2026-12"
evidence_tier: T2
verdict: scales-up
horizon_regimes:
  - multi-turn-session
  - multi-agent-swarm
optimizes:
  - token-efficiency
  - loop-safety
symptoms:
  - silent-livelock
summary: "Decouples prefix-directory lookup from KV page storage across data-parallel attention ranks so each shared prefix is stored once and redistributed over high-bandwidth interconnects."
observations:
  - claim: "Assigning single-owner KV pages across all DP ranks pools aggregate PCIe bandwidth and eliminates redundant cross-rank cache duplication."
    metric: "Up to 37% higher prefill throughput and 5x lower p95 TTFT vs SGLang HiCache / emulated LMCache"
    source_url: "https://arxiv.org/abs/2612.23532"
    locator: "Abstract (arXiv:2612.23532v1)"
  - claim: "Evaluation runs real coding-agent traces over GLM-5.3 on an eight-GPU scale-up node."
    metric: "8x NVIDIA B200 GPUs serving GLM-5.3 coding-agent workloads"
    source_url: "https://arxiv.org/abs/2612.23532"
    locator: "Abstract (arXiv:2612.23532v1)"
edges:
  requires: []
  synergizes_with:
    - p1-prefix-cache-thrashing
    - p1-latentjoin-mla-kv-spectral-guard
    - p4-canonifier-bft-inference
    - p6-perdura-runtime-keeps-state
  conflicts_with: []
  evolved_from:
    - p1-memgpt-virtual-context
labs:
  - independent-researchers
tags:
  - cokv
  - kv-cache
  - data-parallel
  - nvlink
  - multi-agent-serving
---

## Mechanism

Standard data-parallel attention assigns each GPU rank a private KV cache, pinning cold loads to one PCIe link and forcing schedulers to choose between cache affinity and compute balance. CoKV maintains a consistent shared prefix directory on every rank while assigning each KV page exactly one owning rank across host and GPU memory tiers. When any rank needs a page, the owner loads it into the NVLink scale-up domain for fast redistribution, storing each shared prefix once.

## Model-7 Operational Implications

Shared-prefix multi-agent coding swarms benefit directly when KV pages become cluster-addressed virtual memory objects. Combining CoKV page ownership with per-replica admission caps removes affinity-skew stalls across Model-7 worker fleets that fork many sub-agents from one common repository snapshot.

## Failure Modes & Gotchas

Benefits assume a fast scale-up interconnect such as NVLink between ranks; cross-node deployments over slower fabrics lose redistribution headroom. Lockstep DP attention remains sensitive to tail page-miss stalls if the prefix directory drifts or if adversarial/divergent agent branches eliminate shared-prefix overlap.
