---
id: example-recipe-id
title: "Example Harness Stack Recipe"
pillar_focus:
  - P1
  - P3
horizon_regime: multi-day-autonomous
evidence_tier: T3
lab_id: metaventions-ai
repo_url: "https://github.com/Dicoangelo/harness-index"
summary: "Concise overview of the composed harness stack and the target deployment horizon."
techniques:
  - context-compaction-livelock-guard
  - ed25519-jcs-merkle-seal
tradeoffs:
  - "Explicit engineering tradeoff #1 (cost, latency, complexity)."
  - "Explicit engineering tradeoff #2."
avoid_symptoms:
  - silent-livelock
proof_cmd: "node verify.mjs dist/api/v1/manifest.json"
updated: "2026-12-20"
observations:
  - claim: "Primary empirical claim documenting this deployed stack."
    metric: "Measured property or guarantee."
    source_url: "https://github.com/Dicoangelo/harness-index"
    locator: "README.md, Architecture"
---

## Architecture Notes

Explain how the listed techniques compose and what order they run inside the agent control loop.

## Deployment Checklist

List concrete runtime gates required before operating this stack autonomously.
