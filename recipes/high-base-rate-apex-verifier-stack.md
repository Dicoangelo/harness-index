---
id: "high-base-rate-apex-verifier-stack"
title: "High-Base-Rate APEX Verifier & Safe Evolution Stack"
pillar_focus:
  - "P3"
  - "P5"
  - "P6"
horizon_regime: "multi-day-autonomous"
evidence_tier: "T1"
lab_id: "independent-researchers"
repo_url: "https://arxiv.org/abs/2612.28864"
summary: "Pairs APEX offline RLVR projection with early evolving-code verification, tangent-kernel reward-hacking screens, AWE probes, Onus exact paired tests, and S-Code two-evaluator Skill promotion."
techniques:
  - "p5-apex-offline-rlvr"
  - "p3-codeverifier-evolving-states"
  - "p5-gradient-geometry-reward-hacking"
  - "p5-verifier-truth-gap"
  - "p6-onus-guilty-until-proven"
  - "p3-snyk-agent-scan"
  - "p6-verified-experience-shared-skills"
  - "p5-benjamini-hochberg-fdr"
tradeoffs:
  - "Requires mixed-outcome rollout groups (both pass and fail examples) and >= 6 discordant pairs for promotion."
  - "Intentionally slows skill rollout velocity to eliminate 30-58% noisy selection acceptances."
avoid_symptoms:
  - "circular-eval-overfit"
  - "post-compaction-amnesia"
  - "intent-lineage-drift"
updated: "2026-12-20"
observations:
  - claim: "Combines APEX density-ratio projection with Onus paired-test gating (0.07%/0.81% noise acceptance vs 30%/58%) and S-Code two-evaluator skill promotion."
    metric: "1/[Nq(1-q)] bound; 22-23% fewer model calls via S-Code Experiences"
    source_url: "https://arxiv.org/abs/2612.21080"
    locator: "Abstract"
---

## Architecture Notes

Screen candidate verifiers offline with tangent-kernel linearization (`p5-gradient-geometry-reward-hacking`), score intermediate diffs with `p3-codeverifier-evolving-states`, train offline policies via `p5-apex-offline-rlvr`, monitor live `p5-verifier-truth-gap` AWE probes, and promote prompts or skills only after clearing `p6-onus-guilty-until-proven` paired tests and `p6-verified-experience-shared-skills` two-evaluator quorum.

## Deployment Checklist

- Reject rollout batches lacking mixed correct/incorrect labels before fitting APEX.
- Block any agent-package update resting on fewer than 6 discordant paired items.
