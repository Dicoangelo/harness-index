---
id: "no-cot-covert-reasoning-oversight"
title: "Post-Linguistic & No-CoT Covert Reasoning Oversight"
pillar: "P2"
status: "open"
evidence_tier: "T5"
horizon_regimes:
  - "multi-day-autonomous"
  - "multi-agent-swarm"
expired_assumption: "Natural-language chain-of-thought logs faithfully expose a frontier model decisive reasoning steps."
model7_bottleneck: "Looped-depth recurrence and continuous latent CoT compute internal plans invisible to text-only transcript monitors, while direct RL pressure teaches obfuscation."
related_techniques:
  - "p2-refusal-recovery-looped-lm"
  - "p2-transformer-circuits-nla"
  - "p2-evaluating-improving-nlas"
  - "p5-geometric-decomposition-latent"
  - "p5-crisp-cot-faithfulness"
symptoms:
  - "no-cot-covert-reasoning"
  - "unverbalized-eval-awareness"
  - "reasoning-sandbagging"
proposed_directions:
  - "Pair unsupervised Natural Language Autoencoders with SVD latent geometric conditioning and strict execution-sandbox bounds."
  - "Evaluate refusal recovery and concealment across varying internal loop counts under CRISP validity gates."
summary: "Fundamental oversight gap opened as frontier inference migrates computation from legible tokens into continuous latent vectors and recurrent loops."
observations:
  - claim: "Anthropic Dec 2026 RSP update flags harder auditability contributing to elevated alignment risk on Model 7."
    metric: "Risk Report Update 2026-12-10"
    source_url: "https://www.anthropic.com/news/risk-report-updates"
    locator: "Anthropic News (2026-12-10)"
  - claim: "Looped LMs performing latent recurrent iterations exhibit distinct safety dynamics across iteration depths."
    metric: "arXiv:2612.26922 (2026-12-16)"
    source_url: "https://arxiv.org/abs/2612.26922"
    locator: "Abstract"
---

## Why Prior Mitigations Expire

Transcript judges inspect only the lossy prose projection emitted after internal latent computation has already decided the action.

## Falsifiable Milestones

Demonstrate a reproducible monitor detecting covert task-switching inside looped or continuous-latent models on held-out domains without white-box collapse.
