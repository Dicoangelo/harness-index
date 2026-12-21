---
id: "prefix-cache-thrashing-multi-agent-bursts"
title: "Prefix-Cache Thrashing Under Multi-Agent Serving Bursts"
pillar: "P1"
status: "open"
evidence_tier: "T1"
horizon_regimes:
  - "multi-agent-swarm"
  - "multi-day-autonomous"
expired_assumption: "FCFS batching with automatic KV prefix caching scales linearly with concurrent multi-turn agent counts."
model7_bottleneck: "Brief 1-minute concurrency surges past cache-disabled throughput collapse KV hit rates across SGLang and vLLM, degrading cluster throughput below all-miss baselines."
related_techniques:
  - "p1-prefix-cache-thrashing"
  - "p1-cokv-page-ownership"
  - "p1-latentjoin-mla-kv-spectral-guard"
  - "p1-self-induced-livelock"
symptoms:
  - "silent-livelock"
proposed_directions:
  - "Combine adaptive KV-pressure admission control with cross-rank CoKV page ownership under adversarial burst traces."
  - "Expose backpressure signals directly to agent harnesses so retry loops pause instead of compounding thrash."
summary: "Open serving-plane stability gap where short multi-agent concurrency bursts induce hysteresis and KV cache thrashing without coordinated harness-server admission control."
observations:
  - claim: "Demonstrates 1-minute bursts on SGLang/vLLM collapse prefix-cache hit rates once concurrency exceeds cache-disabled throughput."
    metric: "arXiv:2612.29390 (2026-12-17)"
    source_url: "https://arxiv.org/abs/2612.29390"
    locator: "Abstract"
---

## Why Prior Mitigations Expire

Autoscaling GPU replicas reacts on minutes-scale latency while prefix-cache collapse unfolds inside seconds, locking active agents into synchronous re-prefill storms.

## Falsifiable Milestones

Standardize a burst-recovery benchmark demonstrating zero throughput cliff across 3x agent fan-out spikes on multi-rank SGLang and vLLM clusters.
