---
id: "formal-verified-coding-sandbox"
title: "Formally Verified Coding & Kernel Sandbox Stack"
pillar_focus:
  - "P3"
  - "P6"
horizon_regime: "multi-day-autonomous"
evidence_tier: "T1"
lab_id: "mit-berkeley-academia"
repo_url: "https://arxiv.org/abs/2612.19882"
summary: "Combines formal action governance, Lean/CUDA verifier harnesses, capability sandboxing, and tamper-resistant external trace receipts while excluding probabilistic code-state scoring."
techniques:
  - "p3-ai-agent-gov-formal-verif"
  - "p3-formalecon-lean-multiagent"
  - "p3-cuverflo-verified-cuda"
  - "p3-camel-prompt-injection-design"
  - "p3-agents-tamper-own-traces"
  - "p6-swelsp-symbol-indexed"
tradeoffs:
  - "Writing formal specs and Lean/verifier obligations raises upfront engineering effort per target domain."
  - "Verifier-guided loops execute slower per candidate than unverified single-shot generation."
avoid_symptoms:
  - "circular-eval-overfit"
  - "symlink-bypass"
  - "intent-lineage-drift"
updated: "2026-12-20"
observations:
  - claim: "CuVerFlo and FormalEcon replace fragile unit-test proxies with formal proof assistants and machine-checked verification loops."
    metric: "Verified Lean/Rust CUDA harnesses (2612.23709, 2612.29125)"
    source_url: "https://arxiv.org/abs/2612.29125"
    locator: "Abstract"
---

## Architecture Notes

Route edits through LSP-indexed navigation (`p6-swelsp-symbol-indexed`), enforce policy preconditions via `p3-ai-agent-gov-formal-verif`, and require Lean or Rust/CUDA formal sign-off inside isolated capability sandboxes while shipping append-only receipts outside the agent container. Probabilistic state scorers such as `p3-codeverifier-evolving-states` are intentionally omitted because they conflict with machine-checked Verus and Lean proof obligations.

## Deployment Checklist

- Pin Lean/compiler toolchain versions inside read-only sandbox images.
- Verify external trace collector rejects writes from the agent UID.
