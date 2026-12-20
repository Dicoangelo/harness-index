---
id: example-symptom-playbook
title: "Example Failure Playbook"
symptom: silent-livelock
severity: critical
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
summary: "Diagnostic and remediation workflow for a Model-7 harness failure symptom."
signals:
  - "Observable runtime or telemetry signal #1."
  - "Observable signal #2."
triage_steps:
  - step: 1
    action: "Isolate the suspect loop, trace, or state boundary."
    check: "Exact metric, log pattern, or verification output confirming cause."
  - step: 2
    action: "Apply mitigation and verify recovery on an off-policy probe."
    check: "Exact invariant confirming the failure no longer recurs."
mitigations:
  - context-compaction-livelock-guard
escalation_criteria: "When to halt autonomous execution and require human review."
observations:
  - claim: "Source claim describing how this failure presents in practice."
    metric: "Observed frequency or severity."
    source_url: "https://github.com/Dicoangelo/harness-index"
    locator: "Section 1"
---

## Root Cause Analysis

Detail the causal chain linking the symptom to harness assumptions.

## Recovery & Postmortem Gate

Describe durable regression tests to add before resuming unattended runs.
