---
id: "anthropic-managed-agents-stack"
title: "Anthropic Decoupled Managed Agents + NLA Oversight Stack"
pillar_focus:
  - "P2"
  - "P3"
  - "P6"
horizon_regime: "multi-day-autonomous"
evidence_tier: "T3"
lab_id: "anthropic"
repo_url: "https://www.anthropic.com/research/managed-agents"
summary: "Production interface blueprint separating append-only Session logs, Harness loops, and isolated Sandbox containers, augmented with Natural Language Autoencoders and activation probes."
techniques:
  - "p6-anthropic-managed-agents"
  - "p2-transformer-circuits-nla"
  - "p2-evaluating-improving-nlas"
  - "p2-anthropic-sleeper-probes"
  - "p2-anthropic-dec2026-risk-updates"
  - "p3-agents-tamper-own-traces"
tradeoffs:
  - "Adds RPC serialization and container isolation latency versus single-process local runners."
  - "Activation probes and NLAs require white-box residual-stream access unavailable on closed third-party APIs."
avoid_symptoms:
  - "silent-livelock"
  - "no-cot-covert-reasoning"
  - "unverbalized-eval-awareness"
  - "symlink-bypass"
updated: "2026-12-20"
observations:
  - claim: "Decouples Session, Harness, and Sandbox behind stable virtualized interfaces while layering unsupervised activation-level oversight."
    metric: "3-plane production runtime + NLA verbalizer/reconstructor"
    source_url: "https://www.anthropic.com/research/managed-agents"
    locator: "Anthropic Engineering/Research (2026-04-08)"
---

## Architecture Notes

Keep the append-only `Session` log outside the `Sandbox` filesystem so coding agents cannot edit their own histories (`p3-agents-tamper-own-traces`). Let the stateless `Harness` swap model generations freely while pairing transcript monitoring with lightweight linear probes (`p2-anthropic-sleeper-probes`) and unsupervised NLAs (`p2-transformer-circuits-nla`) on internal deployments.

## Deployment Checklist

- Confirm container user holds zero write permissions on the Session event store.
- Validate NLA faithfulness using `p2-evaluating-improving-nlas` benchmarks before trusting summaries.
- Gate automated AI R&D escalations to Anthropic Dec 2026 RSP uncertainty criteria.
