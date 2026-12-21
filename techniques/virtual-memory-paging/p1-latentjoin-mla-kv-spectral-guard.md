---
id: p1-latentjoin-mla-kv-spectral-guard
title: "LatentJoin: Subspace RoPE-Phase Repair and Spectral Anomaly Governance for Fork-Join KV Reuse"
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
  - oversight-fidelity
  - invariant-retention
symptoms:
  - no-cot-covert-reasoning
  - steganographic-collusion
summary: "Repairs fork-join Multi-Head Latent Attention (MLA) KV caches directly in compressed 512-dimensional latent space via subspace RoPE-phase repair (4.05x-10.41x faster than CacheBlend, 8.89x less KV memory) and enforces a pre-load Layer-3 Spectral Latent-Cone Guard that cuts HijackKV poisoning from 90%-95% to 0.0% (0.0% FP) in 1.40 ms."
observations:
  - claim: "LatentJoin repairs fork-join MLA KV caches directly in compressed 512-dimensional space instead of unpacking into per-head tensors as CacheBlend does, avoiding massive memory and network traffic inflation."
    metric: "8.89x less KV memory on 16-head DeepSeek-V2-Lite (analytically up to 71.11x on 128-head DeepSeek-V3)"
    source_url: "https://arxiv.org/abs/2612.21308"
    locator: "Abstract (arXiv:2612.21308v1)"
  - claim: "Across 50 multi-agent triage and forensics tasks on DeepSeek-V2-Lite-Chat and live two-node TCP links, LatentJoin sharply reduces join Time-to-First-Token while matching or beating CacheBlend in perplexity, KL divergence, and fact recall."
    metric: "4.05x single-node join TTFT speedup (4.28x on systems triage); 6.38x faster over TCP at 2K tokens and 10.41x faster at 4K tokens"
    source_url: "https://arxiv.org/abs/2612.21308"
    locator: "Abstract (arXiv:2612.21308v1)"
  - claim: "A pre-load Layer-3 Spectral Latent-Cone Guard screens remote worker KV caches against standard, stealth, and scalar-damped adaptive HijackKV poisoning attacks."
    metric: "HijackKV attack success cut from 90%-95% to 0.0% with 0.0% false positives in 1.40 ms"
    source_url: "https://arxiv.org/abs/2612.21308"
    locator: "Abstract (arXiv:2612.21308v1)"
edges:
  requires: []
  synergizes_with:
    - p1-cokv-page-ownership
    - p1-prefix-cache-thrashing
    - p5-darwin-immune-v050
    - p5-geometric-decomposition-latent
    - p4-covert-assistance
    - p4-canonifier-bft-inference
  conflicts_with: []
  evolved_from:
    - p1-cokv-page-ownership
    - p1-prefix-cache-thrashing
labs:
  - independent-researchers
tags:
  - t075
  - latentjoin
  - mla
  - kv-cache
  - rope-repair
  - fork-join
  - spectral-guard
  - hijackkv
---

## Problem

Fork-join multi-agent workflows spawn parallel workers from one shared incident prompt to inspect separate telemetry or configuration files before merging findings at a verifier node. Re-prefilling merged text from raw tokens wastes compute, but reusing precomputed KV caches on Multi-Head Latent Attention (MLA) models breaks in three ways: shifting a worker branch in Rotary Position Embedding (RoPE) space corrupts earlier attention to the shared prompt and omits sibling cross-attention; unpack-and-repair methods like CacheBlend expand 512-dimensional compressed MLA vectors into per-head tensors (`8.89x` memory/network blowup on 16-head DeepSeek-V2-Lite, up to `71.11x` on 128-head DeepSeek-V3); and trusting remote worker KV states opens the verifier to `HijackKV` poisoning, where hidden upstream directives hijack decisions even when visible transcript text looks benign.

## Mechanism

LatentJoin (Mohammed Kamran Syed et al., Dec 2026) unifies compressed KV repair with pre-load spectral governance:

1. **Compressed 512-Dim Subspace RoPE-Phase Repair:** Realigns positional phases and restores sibling attention directly inside MLA's compressed 512-dimensional latent cache rather than materializing full per-head K/V tensors. Across 50 multi-agent triage and forensics tasks on DeepSeek-V2-Lite-Chat, this delivers `4.05x` faster single-node join TTFT (`4.28x` on systems triage), `6.38x` over a live two-node TCP link at 2K tokens, and `10.41x` at 4K tokens with `8.89x` less KV memory while matching or beating CacheBlend on perplexity, KL divergence, and fact recall.
2. **Pre-Load Layer-3 Spectral Latent-Cone Guard:** Before attaching any remote worker KV cache to the verifier node, projects Layer-3 latent states onto a calibrated spectral cone to flag off-manifold steering perturbations injected by standard, stealth, or scalar-damped adaptive `HijackKV` attacks, dropping attack success from `90%-95%` to `0.0%` at `0.0%` false positives in `1.40 ms`.

## Tradeoffs & Failure Boundaries

Empirical numbers are measured on 16-head DeepSeek-V2-Lite-Chat (`71.11x` memory savings on 128-head DeepSeek-V3 is analytical), and spectral cone thresholds must be re-calibrated per base model family and MLA compression rank. Pre-load latent governance defends against KV-space covert payloads (`HijackKV`), not semantic prompt injections encoded cleanly in visible worker prose; combine with capability-bound authorization (`p3-capproof-execution-lease`) and cross-family spectral contagion monitoring (`p5-darwin-immune-v050`).
