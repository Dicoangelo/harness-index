---
id: "freehand-minimal-frontier-stack"
title: "Freehand Minimal Frontier Loop + Deterministic Safety Ring"
pillar_focus:
  - "P1"
  - "P3"
  - "P6"
horizon_regime: "multi-day-autonomous"
evidence_tier: "T1"
lab_id: "independent-researchers"
repo_url: "https://arxiv.org/abs/2612.02442"
summary: "Pairs Freehand minimal reasoning autonomy (shell, model-owned memory, meter) with Perdura crash-recoverable state and non-negotiable deterministic security and compaction-lease boundaries."
techniques:
  - "p6-freehand-bitter-lesson"
  - "p6-perdura-runtime-keeps-state"
  - "p6-swelsp-symbol-indexed"
  - "p3-meta-agents-rule-of-two"
  - "p3-camel-prompt-injection-design"
  - "p3-ietf-rfc8032-ed25519"
  - "p3-ietf-rfc8785-jcs"
  - "p1-meta-vengine-mlock-lease"
tradeoffs:
  - "Underperforms prescriptive harnesses on smaller/weaker model tiers where KEEL scaffolding wins."
  - "Leaves planning efficiency dependent on strong frontier instruction following and budget metering."
avoid_symptoms:
  - "silent-livelock"
  - "post-compaction-amnesia"
  - "symlink-bypass"
updated: "2026-12-20"
observations:
  - claim: "Freehand beats Codex, Claude Code, and Gemini CLI first-party harnesses in all 11 frontier settings while keeping security isolated."
    metric: "+5.1 avg score, 45% lower cost, 17-62% faster than peers"
    source_url: "https://arxiv.org/abs/2612.02442"
    locator: "Abstract"
---

## Architecture Notes

Remove prescriptive step templates and hardcoded compaction thresholds from the model's reasoning loop (`p6-freehand-bitter-lesson`), keep structured workspace state projected externally (`p6-perdura-runtime-keeps-state`), expose LSP symbol handles inside shell output (`p6-swelsp-symbol-indexed`), and lock hard boundaries outside the prompt (`p3-meta-agents-rule-of-two`, `p1-meta-vengine-mlock-lease`).

## Deployment Checklist

- Confirm frontier model tier crosses Freehand's capability threshold vs `p1-keel-slm-harness`.
- Expose live step/token/dollar meter inside every shell turn.
- Enforce Rule-of-Two credential isolation at the container boundary.
