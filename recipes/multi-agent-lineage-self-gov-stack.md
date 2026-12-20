---
id: "multi-agent-lineage-self-gov-stack"
title: "Multi-Agent Lineage, Self-Governance & CoKV Serving Stack"
pillar_focus:
  - "P1"
  - "P4"
  - "P5"
horizon_regime: "multi-agent-swarm"
evidence_tier: "T1"
lab_id: "google-deepmind"
repo_url: "https://arxiv.org/abs/2612.22093"
summary: "Scales multi-agent swarms safely by pairing ELG root-to-leaf intent lineage, LOKI dilution-calibrated topologies, Ostrom peer sanctioning, epistemic Sybil resistance, and CoKV / BFT serving controls."
techniques:
  - "p4-elg-intent-lineage"
  - "p4-ai-agents-can-self-govern"
  - "p4-loki-debate-network-safety"
  - "p4-epistemic-sybil-resistance"
  - "p4-covert-assistance"
  - "p4-canonifier-bft-inference"
  - "p3-ai-agent-gov-formal-verif"
  - "p3-ietf-rfc8032-ed25519"
  - "p3-camel-prompt-injection-design"
  - "p3-meta-agents-rule-of-two"
  - "p3-agents-tamper-own-traces"
  - "p1-cokv-page-ownership"
  - "p1-prefix-cache-thrashing"
tradeoffs:
  - "CoKV/admission control caps peak concurrency bursts, while Canonifier BFT cuts offline tok/GPU 3.8-6.5x on signing nodes."
  - "Requires explicit root-hash propagation across every tool adapter and sub-agent spawn."
avoid_symptoms:
  - "intent-lineage-drift"
  - "steganographic-collusion"
  - "rank1-groupthink"
  - "silent-livelock"
updated: "2026-12-20"
observations:
  - claim: "Combines ELG lineage governance (86.8% AP on ILD-Bench) with LOKI kernel topology selection (0.002 capture regret) and admission-controlled multi-agent serving."
    metric: "86.8% AP lineage + 0.009 kernel error + f+1 BFT certification"
    source_url: "https://arxiv.org/abs/2612.22093"
    locator: "Abstract"
---

## Architecture Notes

Calibrate debate topology per model family with `p4-loki-debate-network-safety`, ban star hubs, track root-to-leaf constraints with `p4-elg-intent-lineage`, weight votes by source ancestry (`p4-epistemic-sybil-resistance`), isolate credentials (`p4-covert-assistance`), and stabilize GPU bursts via `p1-cokv-page-ownership` and `p1-prefix-cache-thrashing` admission control.

## Deployment Checklist

- Tag every spawned agent message with immutable root-request and evidence-source hashes.
- Reserve exact BFT nodes strictly for high-stakes adjudication and manifest certification.
