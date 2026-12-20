---
id: "p4-canonifier-bft-inference"
title: "Canonifier / Unison BFT Deterministic Inference"
pillar: "P4"
category: "collusion-defenses"
era: "2026-12"
evidence_tier: "T1"
verdict: "scales-up"
horizon_regimes:
  - "multi-agent-swarm"
  - "multi-day-autonomous"
optimizes:
  - "audit-verifiability"
  - "oversight-fidelity"
symptoms:
  - "steganographic-collusion"
  - "intent-lineage-drift"
summary: "Specifies LLM inference using canonical exact integer arithmetic so heterogeneous GPUs compute identical bit-for-bit tokens, enabling f+1 Byzantine fault-tolerant generation certificates with low latency."
observations:
  - claim: "Unison replaces floating-point ambiguity with a canonical exact integer arithmetic specification computed identically across multi-vendor GPUs without changing dense-model answers."
    metric: "f+1 matching statements certify each step without consensus; no party steers sampling"
    source_url: "https://arxiv.org/abs/2612.08359"
    locator: "Abstract & BFT deterministic inference"
  - claim: "Decouples fast speculative drafting on stock engines from exact verification on a second GPU to keep interactive serving latency close to stock vLLM."
    metric: "1.11-1.24x stock vLLM latency (8k-128k Llama-3.1-8B); 3.8-6.5x fewer offline tok/GPU on H100"
    source_url: "https://arxiv.org/abs/2612.08359"
    locator: "Abstract"
edges:
  requires:
    - "p3-ietf-rfc8032-ed25519"
  synergizes_with:
    - "p3-ietf-rfc8785-jcs"
    - "p3-agents-tamper-own-traces"
    - "p1-cokv-page-ownership"
  conflicts_with: []
  evolved_from: []
labs:
  - "nvidia"
  - "thinking-machines"
  - "independent-researchers"
tags:
  - "bft-inference"
  - "deterministic-gpu"
  - "exact-arithmetic"
  - "unison"
---

## Problem

Cross-provider verification of model outputs breaks under floating-point nondeterminism: different GPU architectures and kernel batch shapes emit distinct bit patterns for the same prompt. Without deterministic agreement, a malicious or compromised inference node can steer sampling covertly while blaming numerical variance.

## Mechanism

Unison (Canonifier) enforces agreement on a mathematical specification instead of identical binaries:

1. Define a canonical forward-pass function over exact integer arithmetic accelerated on GPU hardware.
2. Separate generation from verification: one node drafts tokens with a stock engine, then checks and publishes the canonical certificate while independent verifiers audit chunks in parallel.
3. Accept a step only when f+1 independent verifiers sign matching output and state hashes, blocking unilateral sampling manipulation.

## Tradeoffs & Failure Boundaries

Bit-exact execution shifts cost from latency to GPU capacity: offline throughput drops 3.8x to 6.5x per H100 versus stock vLLM even though online drafted latency stays within 1.11x to 1.24x. Reserve BFT certificates for high-stakes verifier, arbiter, and signing nodes.
