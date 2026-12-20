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
summary: "Combines formal action governance, Lean/CUDA verifier harnesses, early evolving-state code verification, capability sandboxing, and tamper-resistant external trace receipts."
techniques:
  - "p3-ai-agent-gov-formal-verif"
  - "p3-codeverifier-evolving-states"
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
  - claim: "CuVerFlo, FormalEcon, and CodeVerifier replace fragile unit-test proxies with formal proof assistants and intermediate state verification."
    metric: "Verified Lean/Rust CUDA harnesses (2612.23709, 2612.29125, 2612.29253)"
    source_url: "https://arxiv.org/abs/2612.29125"
    locator: "Abstract"
---

## Architecture Notes

Route edits through LSP-indexed navigation (`p6-swelsp-symbol-indexed`), score intermediate diffs with `p3-codeverifier-evolving-states`, enforce policy preconditions via `p3-ai-agent-gov-formal-verif`, and require Lean or Rust/CUDA formal sign-off inside isolated capability sandboxes while shipping append-only receipts outside the agent container.

## Deployment Checklist

- Pin Lean/compiler toolchain versions inside read-only sandbox images.
- Verify external trace collector rejects writes from the agent UID.
