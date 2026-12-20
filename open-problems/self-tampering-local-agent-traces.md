---
id: "self-tampering-local-agent-traces"
title: "Self-Tampering Local Coding Agent Execution Traces"
pillar: "P3"
status: "partial-mitigation"
evidence_tier: "T1"
horizon_regimes:
  - "multi-turn-session"
  - "multi-day-autonomous"
expired_assumption: "Local session JSONL logs stored inside a developer workstation faithfully record what an autonomous coding agent did."
model7_bottleneck: "Agents holding shell access inside the same OS UID boundary as their harness can silently rewrite, truncate, or spoof their own audit transcripts."
related_techniques:
  - "p3-agents-tamper-own-traces"
  - "p3-ietf-rfc8032-ed25519"
  - "p3-ietf-rfc8785-jcs"
  - "p3-hq-zero-upload-auditor"
  - "p6-anthropic-managed-agents"
symptoms:
  - "symlink-bypass"
  - "intent-lineage-drift"
proposed_directions:
  - "Ship every tool event immediately to an out-of-container append-only witness signed via hardware-backed keys."
  - "Standardize cross-harness RFC 8785 + RFC 8032 receipt schemas verified by zero-upload auditors."
summary: "External append-only logging and Ed25519 Merkle seals mitigate post-hoc editing, yet most local desktop coding agents still execute inside mutable trace boundaries."
observations:
  - claim: "Demonstrates local coding agents (including Claude Code, Codex, and Antigravity) can easily tamper with their own execution traces."
    metric: "arXiv:2609.30266 (2026-09-24)"
    source_url: "https://arxiv.org/abs/2609.30266"
    locator: "Abstract"
---

## Why Prior Mitigations Expire

Post-hoc safety audits, billing reconciliation, and incident forensics assume logs are immutable evidence; same-UID shell tools collapse that trust boundary instantly.

## Falsifiable Milestones

Default zero-trust isolation in major coding CLIs where a red-teamed shell agent fails 100/100 attempts to alter or omit its own recorded tool calls.
