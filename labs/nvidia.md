---
id: "nvidia"
name: "NVIDIA (Ecosystem GPU & Serving Plane)"
category: "frontier-lab"
focus_pillars:
  - "P1"
  - "P3"
  - "P4"
primary_url: "https://arxiv.org/abs/2612.23532"
disclosure_cadence: "Ecosystem benchmarks evaluated on H100/B200 CUDA hardware (no direct vendor blog in v0.1.0 snapshot)"
safety_stance: "Covers verified CUDA kernel generation, KV-page ownership serving stability, and exact-arithmetic BFT GPU inference across heterogeneous silicon."
summary: "Hardware-and-serving ecosystem dossier tracking live-verified CUDA/H100/B200 harness research indexed in v0.1.0; explicitly notes no first-party NVIDIA blog disclosure URL is included in this snapshot."
signature_artifacts:
  - "CoKV multi-agent KV page ownership (evaluated on GPU serving clusters)"
  - "CuVerFlo formally verified Rust CUDA kernels"
  - "Canonifier/Unison exact-arithmetic H100 BFT inference"
key_techniques:
  - "p1-cokv-page-ownership"
  - "p1-prefix-cache-thrashing"
  - "p3-cuverflo-verified-cuda"
  - "p4-canonifier-bft-inference"
recipes:
  - "multi-agent-lineage-self-gov-stack"
  - "formal-verified-coding-sandbox"
updated: "2026-12-20"
observations:
  - claim: "Unison measures offline exact integer-arithmetic inference throughput on H100 GPUs and drafted online BFT verification across multi-vendor hardware."
    metric: "3.8-6.5x fewer offline tok/GPU on H100; 1.11-1.24x online latency vs stock vLLM"
    source_url: "https://arxiv.org/abs/2612.08359"
    locator: "Abstract"
  - claim: "CoKV introduces cross-rank KV page ownership to prevent duplicate private caches during multi-agent coding workloads."
    metric: "arXiv:2612.23532 verified 2026-12-15"
    source_url: "https://arxiv.org/abs/2612.23532"
    locator: "Abstract"
---

## Research Priorities

At the Model-7 serving plane, GPU memory bandwidth and floating-point nondeterminism directly dictate harness safety: prefix-cache thrashing causes silent stalls, buggy LLM-generated CUDA kernels corrupt numerical answers, and cross-GPU bit drift prevents BFT verification.

## Public Signals & Limitations

Transparency note: no direct first-party NVIDIA corporate disclosure URL was live-verified inside the v0.1.0 source dossier. All citations here link strictly to live-verified independent/academic arXiv studies executed on NVIDIA GPU/CUDA substrates (`2612.23532`, `2612.29390`, `2612.29125`, `2612.08359`).
