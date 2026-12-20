---
id: "thinking-machines"
name: "Thinking Machines Lab (Adjacent RLVR & Determinism Scope)"
category: "frontier-lab"
focus_pillars:
  - "P4"
  - "P5"
primary_url: "https://arxiv.org/abs/2612.08359"
disclosure_cadence: "Ecosystem tracker (no first-party lab URL verified in v0.1.0 snapshot)"
safety_stance: "Tracks reproducible deterministic inference, offline RLVR accuracy projection, gradient-geometry reward-hacking screens, and deep TTT stability relevant to post-training infrastructure."
summary: "Placeholder ecosystem dossier grouping verified Dec 2026 RLVR, deterministic-inference, and TTT-stability papers; explicitly notes no direct first-party Thinking Machines disclosure URL is included in v0.1.0."
signature_artifacts:
  - "Deterministic BFT inference spec (Canonifier/Unison adjacent baseline)"
  - "APEX offline RLVR accuracy projection"
  - "Gradient-geometry reward-hacking prediction"
key_techniques:
  - "p4-canonifier-bft-inference"
  - "p5-apex-offline-rlvr"
  - "p5-gradient-geometry-reward-hacking"
  - "p5-deep-ttt-silent-collapse"
recipes:
  - "high-base-rate-apex-verifier-stack"
  - "spectral-ttt-stability-stack"
updated: "2026-12-20"
observations:
  - claim: "APEX derives finite-sample accuracy projection for offline RLVR over cached binary verifier labels without online exploration."
    metric: "Sample error bound 1/[Nq(1-q)] (arXiv:2612.28864)"
    source_url: "https://arxiv.org/abs/2612.28864"
    locator: "Abstract"
  - claim: "Linearized tangent-kernel simulation predicts RLVR reward hacking from imperfect verifiers before training compute is spent."
    metric: "Evaluated up to 8B params (arXiv:2612.24033)"
    source_url: "https://arxiv.org/abs/2612.24033"
    locator: "Abstract"
---

## Research Priorities

This dossier tracks the open scientific cluster around deterministic serving, verifier-guided post-training, and continual TTT memory stability that defines frontier post-training research agendas.

## Public Signals & Limitations

Transparency note: no first-party Thinking Machines Lab blog post or repository URL is present in the v0.1.0 live-verified dossier. All linked sources are strictly verified arXiv papers (`2612.08359`, `2612.28864`, `2612.24033`, `2612.29065`) from their respective independent authors, tracked here purely as domain coverage until first-party disclosures are verified.
