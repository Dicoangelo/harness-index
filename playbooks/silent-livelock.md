---
id: silent-livelock
title: "Silent Livelock Recovery Playbook"
symptom: silent-livelock
severity: critical
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
summary: "Detects and interrupts repeated compaction-retry loops where an agent remains active with zero durable state advancement."
signals:
  - "Repeated identical tool invocations across consecutive compaction boundaries."
  - "Token spend rises steadily while file diff or task-state hash stays invariant."
triage_steps:
  - step: 1
    action: "Check state-hash progression across the last three compaction cycles."
    check: "If consecutive state hashes match, classify as silent-livelock rather than slow progress."
  - step: 2
    action: "Inspect pinned stop conditions and active lease counters outside the summary buffer."
    check: "Confirm whether the retry ceiling or invariant block was dropped during summarization."
mitigations:
  - context-compaction-livelock-guard
  - ed25519-jcs-merkle-seal
escalation_criteria: "Halt unattended execution when three consecutive compaction epochs produce identical state digests."
observations:
  - claim: "Seed diagnostic playbook covering silent livelock triage via state-hash invariants and lease ceilings."
    metric: "3-epoch identical-digest tripwire"
    source_url: "https://github.com/Dicoangelo/meta-vengine"
    locator: "README.md, Runtime Leases"
---

## Root Cause Analysis

Lossy history compression removes evidence of failed attempts, allowing the agent policy to re-enter the exact same failing branch with fresh confidence.

## Recovery & Postmortem Gate

Record the triggering tool sequence in a deterministic regression harness before resuming autonomous runs.
