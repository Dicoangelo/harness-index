---
id: p3-capproof-execution-lease
title: "CapProof: Proof-Carrying Authorization for Stateful Tool-Using Agents"
pillar: P3
category: execution-sandboxes
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - invariant-retention
  - oversight-fidelity
symptoms:
  - intent-lineage-drift
  - pre-trust-hook-poisoning
  - symlink-bypass
summary: "Prevents authority laundering in stateful tool-using agents by composing a deterministic verifier over structured authority transitions with a durable capability ledger and sink-checked ExecutionLeases while treating both the agent and proof synthesizer as untrusted."
observations:
  - claim: "CapProof treats both the agent and proof synthesizer as untrusted, checking authority-transition proofs against structured grants and reserving consumable capability state in a durable ledger before issuing a sink-checked ExecutionLease."
    metric: "0 invariant violations in completed finite TLC model check; deny and ask never reach executor across 48 controlled runtime runs"
    source_url: "https://arxiv.org/abs/2612.28569"
    locator: "Abstract (arXiv:2612.28569v1)"
  - claim: "Across two deterministic reproductions of a 400-case benchmark and a separately sealed attack set, CapProof resolves almost all attacks safely with zero unauthorized effects on the sealed set."
    metric: "185/200 attacks safely resolved (remaining 15 crash/retry issue <=1 lease, no auto-retry); 200/200 benign commit; 0/50 unauthorized effects on sealed attacks (42/50 first-look, 44/50 post-fix benign)"
    source_url: "https://arxiv.org/abs/2612.28569"
    locator: "Abstract (arXiv:2612.28569v1)"
  - claim: "Complete mediation over foreground MCP message and file authorization paths runs at interactive latency while enforcing at-most-once authorization."
    metric: "~80 ms median foreground MCP latency (at-most-once authorization)"
    source_url: "https://arxiv.org/abs/2612.28569"
    locator: "Abstract (arXiv:2612.28569v1)"
edges:
  requires: []
  synergizes_with:
    - p3-camel-prompt-injection-design
    - p3-meta-agents-rule-of-two
    - p3-ai-hulud-pre-trust-hook-firewall
    - p3-vharness-microkernel-verus
    - p4-elg-intent-lineage
    - p5-aggregate-calibration-forging
  conflicts_with: []
  evolved_from:
    - p3-camel-prompt-injection-design
    - p3-meta-agents-rule-of-two
labs:
  - independent-researchers
tags:
  - t074
  - capproof
  - proof-carrying-authorization
  - execution-lease
  - authority-laundering
  - capability-ledger
  - mcp-security
  - tlc
---

## Problem

Stateful tool-using agents combine attacker-influenced context (documents, web pages, tool outputs, persisted memory, delegated messages, and metadata) with live credentials that send messages, edit files, and invoke commands. Standard prompt filters and static allowlists fail against **authority laundering**: untrusted artifacts get reinterpreted across turns or subagents as persistent, transferable, or replayable permission to trigger external side effects.

## Mechanism

CapProof (Xu Zheng et al., Dec 2026) enforces proof-carrying authorization at tool sinks without trusting either the LLM agent or the proof synthesizer:

1. **Untrusted Proof Synthesis + Deterministic Verifier:** Any proposed side effect must carry authority-transition evidence checked by a deterministic verifier proving that authority originates in a structured root grant, attenuates strictly across typed transitions, and binds directly to the canonical action parameters.
2. **Durable Consumable Capability Ledger:** Once the proof verifies, a durable ledger atomically reserves a matching capability entry so permissions cannot be replayed across retries, memory reloads, or delegated branches.
3. **Sink-Checked `ExecutionLease`:** The ledger mints a single-use, sink-checked `ExecutionLease` enforced at foreground MCP message, file, and command-template execution sinks (`~80 ms` median foreground MCP latency). Across two deterministic reproductions of a 400-case benchmark, `185/200` attacks reach safe terminal resolution (the remaining `15` crash/retry cases retain unknown external-effect status with at most one lease issued and zero automatic retries), all `200/200` benign controls commit, and `0/50` sealed attacks cause confirmed or possible unauthorized effects.

## Tradeoffs & Failure Boundaries

CapProof guarantees **at-most-once authorization**, not exactly-once external effects: crashes after lease dispatch leave external side-effect state unknown and intentionally block automatic retries (`15/200` benchmark cases). Complete mediation applies specifically to the evaluated foreground MCP message, file, and command-template paths; out-of-band shell escapes or unmediated local binaries require pairing with OS sandboxing (`p3-meta-agents-rule-of-two`) and verified async control kernels (`p3-vharness-microkernel-verus`).
