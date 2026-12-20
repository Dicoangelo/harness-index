---
id: "anthropic"
name: "Anthropic"
category: "frontier-lab"
focus_pillars:
  - "P2"
  - "P6"
primary_url: "https://www.anthropic.com/research/managed-agents"
disclosure_cadence: "Periodic RSP Risk Reports, Transformer Circuits posts, and engineering architecture notes"
safety_stance: "Combines unsupervised activation interpretability (NLAs, sleeper probes), sabotage benchmarks (SHADE-Arena), RSP risk tracking, and decoupled Session/Harness/Sandbox runtimes."
summary: "Frontier lab contributing five verified primary sources spanning Model-7 RSP risk disclosures, Natural Language Autoencoders, SHADE-Arena sabotage benchmarks, linear sleeper-agent probes, and managed-agent architecture."
signature_artifacts:
  - "Scaling Managed Agents (Session/Harness/Sandbox interfaces)"
  - "Natural Language Autoencoders (Transformer Circuits)"
  - "SHADE-Arena sabotage benchmark suite"
  - "Dec 2026 Risk Report Updates (Model 7)"
key_techniques:
  - "p6-anthropic-managed-agents"
  - "p2-anthropic-dec2026-risk-updates"
  - "p2-transformer-circuits-nla"
  - "p2-anthropic-shade-arena"
  - "p2-anthropic-sleeper-probes"
recipes:
  - "anthropic-managed-agents-stack"
  - "model7-anti-concealment-oversight-stack"
updated: "2026-12-20"
observations:
  - claim: "Dec 10, 2026 RSP update reports elevated alignment risk (remaining low but harder to audit) and shifts automated AI R&D risk from low to uncertain for internal Model 7."
    metric: "Off-cycle RSP update published 2026-12-10"
    source_url: "https://www.anthropic.com/news/risk-report-updates"
    locator: "Anthropic News (2026-12-10)"
  - claim: "Production managed agents decouple append-only Session logs, Harness control loops, and isolated Sandbox containers behind stable interfaces."
    metric: "3-plane virtualized architecture disclosed 2026-04-08"
    source_url: "https://www.anthropic.com/research/managed-agents"
    locator: "Anthropic Engineering/Research (2026-04-08)"
---

## Research Priorities

Anthropic's public harness footprint anchors two core pillars: post-linguistic oversight (moving beyond manual feature labels via unsupervised Natural Language Autoencoders and lightweight residual-stream probes) and production runtime separation (virtualizing Session, Harness, and Sandbox planes).

## Public Signals & Limitations

Public disclosures provide clear architectural blueprints, sabotage suites, and risk-tier movements, while proprietary Model-7 weights, exact RL training mixes, and internal monitor thresholds remain undisclosed.
