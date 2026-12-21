---
id: p5-proof-carrying-scientific-quant-verification
title: "Proof-Carrying Scientific & Quantitative Verification (Constrained Hessian + Lean + Online SupFDR + Anti-Leakage)"
pillar: P5
category: anti-circular-eval
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - oversight-fidelity
  - invariant-retention
symptoms:
  - circular-eval-overfit
  - factor-crowding
summary: "Combines multi-model and human-reproduced physical/mathematical checks (constrained warp-factor Hessian stability, Wilson-coefficient robustness, and zero-sorry Lean 4 formalizations) with quant proof companions, time-uniform Martingale-CEGAR SupFDR admission under delayed feedback, and year-identification temporal leakage audits."
observations:
  - claim: "Frontier OpenAI-assisted M-theory research produces an explicit metastable de Sitter minimum only when multi-model synthesis and independent verification are grounded in constrained warp-factor Hessian stability bounds, Wilson-coefficient robustness, Mathematica human reproduction, Python numerics (Stability12), and zero-sorry Lean 4.35.0 formalization."
    metric: "Metastable de Sitter Lambda/M_4^2 ~ 7e-35; KK stability bounded through 0.12/l_11; Appendix F Lean 4.35.0 checks 13 declarations (generic_wall_background, generic_wall_trace_reduction, signed CS -1/3, 36 trace entries) with standard axioms only and 0 sorry"
    source_url: "https://arxiv.org/abs/2612.30255"
    locator: "Abstract, Section 1.2 & Appendix F (arXiv:2612.30255v1)"
  - claim: "Public companion repository gbdl/ds-frontier publishes three Python numerical packages including Stability12 for residual forces and constrained Hessian analysis through KK scale 0.12/l_11 alongside Section 5 supplements."
    metric: "3 Python packages + Stability12 + Section 5 supplement live HTTP 200"
    source_url: "https://github.com/gbdl/ds-frontier"
    locator: "Companion repository (arXiv:2612.30255)"
  - claim: "Machine-checked Lean 4 proof companions shipped alongside AI-authored QuantLib pricing engine changes disclose hidden mathematical assumptions (midpoint vs limit substitutions, exercise-boundary smoothness) and quantify token cost across real maintainer PR reviews."
    metric: "9 QuantLib items (8 with companions); 5 companion PRs merged with 29/47 declarations standing; 0.17M-4.5M output tokens/item (targeting the 4.0% defect slice needing non-trivial derivation)"
    source_url: "https://arxiv.org/abs/2612.16166"
    locator: "Abstract (arXiv:2612.16166v1)"
  - claim: "Martingale-CEGAR decouples reversible probationary weight from formal structural commitment under delayed settlement, proving online FDR and time-uniform SupFDR bounds while showing apparent Net Sharpe gains disappear inside paired 95% confidence intervals."
    metric: "CSI 500 CalAbs: 18 (CART) & 20 (LLM) promotions (393 & 357/432 epochs); 0/4 BalancedIUT promotions; all 6 paired 95% CIs for proposer Net Sharpe deltas span zero"
    source_url: "https://arxiv.org/abs/2612.26143"
    locator: "Abstract (arXiv:2612.26143v1)"
  - claim: "Date-masking financial news fails to eliminate LLM backtest look-ahead leakage because frontier models infer publication year from context; stratifying accuracy by year-identification separates memorization from real out-of-sample skill."
    metric: "Claude Opus 5.5 on 300 masked JGB commentaries: 77.2% overall balanced accuracy splits into 81.2% (year guessed) vs 50.4% (year missed); replicated on GPT-5.5 and 221 U.S. Treasury commentaries"
    source_url: "https://arxiv.org/abs/2612.28838"
    locator: "Abstract (arXiv:2612.28838v1)"
edges:
  requires:
    - p5-benjamini-hochberg-fdr
  synergizes_with:
    - p3-formalecon-lean-multiagent
    - p5-frontier-alpha-v200
    - p5-beyond-pooled-auc
    - p5-verifier-truth-gap
    - p6-onus-guilty-until-proven
    - p6-alphaevolve-discovery
  conflicts_with: []
  evolved_from:
    - p5-benjamini-hochberg-fdr
    - p3-formalecon-lean-multiagent
labs:
  - openai
  - mit-berkeley-academia
  - independent-researchers
tags:
  - t078
  - proof-carrying-verification
  - lean-4
  - constrained-hessian
  - supfdr
  - martingale-cegar
  - anti-leakage
  - quantlib
  - backtest-hygiene
---

## Problem

Frontier AI agents now synthesize novel theoretical physics constructions, quantitative pricing engines, and self-evolving symbolic trading rules. Across all three domains, persuasive prose and high headline backtest scores routinely mask subtle invalidities: unconstrained stability checks that omit physical constraints, C++ numerical implementations that silently rely on unstated smoothness or limit approximations, premature admission of trading rules before delayed holding-period labels settle, and covert temporal leakage where models deduce publication dates from "undated" market text.

## Mechanism

Proof-carrying scientific and quantitative verification replaces single-score approval with a four-layer falsification pipeline:

1. **Constrained Analytical Stability + Multi-Model/Human Cross-Check + Lean Kernel (`arXiv:2612.30255`):** In G. Bruno De Luca, Eva Silverstein (OpenAI/Stanford), and Gonzalo Torroba's M-theory de Sitter construction (`Lambda/M_4^2 ~ 7e-35`), an OpenAI frontier math model synthesized the `N=24 -> N=4` twist combining negatively curved twisted torus geometry, OM5 negative tension, Casimir energy, and `E_8` wall magnetic energy; an independent internal frontier model verified stability and tightened Section 5.5 energy bounds; human physicists reproduced Section 4 by hand in Wolfram Mathematica; three public Python packages (`github.com/gbdl/ds-frontier`, including `Stability12`) bounded residual forces and constrained warp-factor Hessian components through KK scale `0.12/l_11` across Wilson coefficients; and an AI-generated Lean 4.35.0 formalization checked `generic_wall_background` and `generic_wall_trace_reduction` (signed Chern-Simons integral `-1/3`, all `36` normalized trace entries) with all `13` audited declarations depending solely on standard Lean axioms (`propext`, `Classical.choice`, `Quot.sound`) and zero `sorry` or custom axioms.
2. **Separate Machine-Checked Proof Companions for Library PRs (`arXiv:2612.16166`):** Ye Yang pairs AI-authored QuantLib pricing-engine PRs with standalone Lean 4 theorem companions stating the exact limit, value, or bound under named hypotheses (`29/47` declarations standing across `5` merged companion PRs; `0.17M-4.5M` output tokens/item), exposing hidden midpoint-vs-limit substitutions and unverified exercise-boundary smoothness assumptions.
3. **Time-Uniform Online SupFDR Under Delayed Feedback (`arXiv:2612.26143`):** Weiran Zhao and Ting Gao's `Martingale-CEGAR` separates reversible probationary shadow weights from formal rule admission across interleaved substreams matching causal settlement lags (latching daily, committing on 5-day boundaries) with formal online FDR and time-uniform SupFDR bounds.
4. **Year-Identification Anti-Leakage Stratification (`arXiv:2612.28838`):** Yuki Oda and Kiyoshi Izumi prove date-masked bond commentaries still leak temporal identity (`81.2%` balanced accuracy when Claude Opus 5.5 guesses the publication year vs `50.4%` when it misses, replicated on GPT-5.5 and U.S. Treasury commentaries), requiring every historical LLM forecast audit to report stratified accuracy by date-guess correctness.

## Tradeoffs & Failure Boundaries

Machine-checked companions explicitly disclose what they *cannot* verify: floating-point rounding behavior, early returns, input validation, and physical EFT assumptions outside the formal axioms (`arXiv:2612.16166` notes only `4.0%` of historical defects require non-trivial mathematical derivations, making companions cost-effective only on high-stakes mathematical cores). Online SupFDR and strict joint gating (`BalancedIUT`) sharply curtail false discoveries (`0/4` promotions in CSI 300/500 replays) at the cost of slower adaptation in non-stationary regimes.
