---
id: p3-vharness-microkernel-verus
title: "vHarness: Formally Verifying AI Agent Harnesses via a Microkernel Architecture"
pillar: P3
category: formal-verification
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - loop-safety
  - invariant-retention
  - audit-verifiability
symptoms:
  - silent-livelock
  - intent-lineage-drift
summary: "Isolates agent harness async-safety control logic inside a small Verus-verified per-session microkernel while unverified host services handle asynchronous I/O, preventing mis-paired tool results and unrevoked post-cancellation tool launches at ~1 ms turn latency (<0.5% overhead)."
observations:
  - claim: "vHarness defines async safety for agent harnesses and splits rapidly evolving unverified host services from a compact Verus-verified per-session kernel using a three-layer proof (interrupt-safe causal refinement, induction over call sequences, and composition with an asynchronous host model)."
    metric: "3-layer Verus proof extending kernel guarantees to external effects including tool launches"
    source_url: "https://arxiv.org/abs/2612.20556"
    locator: "Abstract (arXiv:2612.20556v1)"
  - claim: "Integrations into Pi (veriPi) and DeepSeek Harness (veriDSH) pass all upstream tests, block every evaluated async-safety failure scenario, and prevent over half of historical bugs across both harnesses."
    metric: "17,719/17,719 upstream tests pass; 63/63 failure scenarios blocked; 440/846 (52.0%) historical bugs prevented"
    source_url: "https://arxiv.org/abs/2612.20556"
    locator: "Abstract (arXiv:2612.20556v1)"
  - claim: "Formally verifying the microkernel boundary imposes negligible runtime overhead during agent turns."
    metric: "~1 ms turn latency (<0.5% end-to-end overhead)"
    source_url: "https://arxiv.org/abs/2612.20556"
    locator: "Abstract (arXiv:2612.20556v1)"
edges:
  requires: []
  synergizes_with:
    - p3-cuverflo-verified-cuda
    - p3-ai-agent-gov-formal-verif
    - p3-capproof-execution-lease
    - p1-meta-vengine-mlock-lease
    - p6-perdura-runtime-keeps-state
    - p6-anthropic-managed-agents
  conflicts_with: []
  evolved_from:
    - p6-perdura-runtime-keeps-state
    - p3-ai-agent-gov-formal-verif
labs:
  - mit-berkeley-academia
tags:
  - t073
  - vharness
  - verus
  - microkernel
  - async-safety
  - formal-verification
  - veripi
  - veridsh
---

## Problem

Agent harnesses mediate everything an LLM sees and executes on a user's machine, yet concurrent I/O events can mutate shared control state while handlers await network or tool responses. Mis-paired tool results trigger repeated work that burns tokens without progress, while unrevoked tool calls can modify local files even after user cancellation. Full-stack verification of sprawling UI and plugin ecosystems is infeasible because those layers change continuously.

## Mechanism

vHarness (Hengbin Zhang et al., SJTU, Dec 2026) observes that the stateful control core governing async safety is compact and stable, motivating an OS microkernel boundary:

1. **Per-Session Verified Kernel:** Extract session state transitions, tool-call pairing, cancellation revocation, and turn lifecycle guards into a small run-to-completion kernel verified in Verus, while keeping UIs, plugins, and async I/O in unverified host services.
2. **Three-Layer Verus Proof Architecture:** Prove (a) interrupt-safe causal refinement for every run-to-completion kernel call, (b) induction over arbitrary call sequences to hold safety invariants across asynchronous interruptions, and (c) composition of the verified kernel with a formal model of the asynchronous host so guarantees extend to external side effects such as tool launches.
3. **Drop-In Harness Integrations:** Retrofitting Pi (`veriPi`) and DeepSeek Harness (`veriDSH`) passes `17,719/17,719` upstream tests, blocks `63/63` evaluated failure scenarios, and eliminates `440/846` (`52.0%`) historical bugs at `~1 ms` turn latency (`<0.5%` end-to-end overhead).

## Tradeoffs & Failure Boundaries

Microkernel verification covers the `52.0%` slice of historical bugs governed by async control-state invariants; semantic bugs inside unverified host plugins, model reasoning flaws, or host-model assumption violations outside the kernel interface remain outside the Verus trust boundary. Pair `vHarness` with proof-carrying capability authorization (`p3-capproof-execution-lease`) and pre-trust repo scanning (`p3-ai-hulud-pre-trust-hook-firewall`) to harden the unverified service layer.
