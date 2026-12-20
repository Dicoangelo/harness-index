---
id: "p5-roy-vetterli-effective-rank"
title: "Roy-Vetterli Effective Rank (eRank)"
pillar: "P5"
category: "spectral-collapse"
era: "2007-09"
evidence_tier: "T1"
verdict: "scales-up"
horizon_regimes:
  - "single-turn"
  - "multi-turn-session"
  - "multi-day-autonomous"
  - "multi-agent-swarm"
optimizes:
  - "oversight-fidelity"
  - "token-efficiency"
  - "audit-verifiability"
symptoms:
  - "rms-spread-illusion"
  - "rank1-groupthink"
  - "factor-crowding"
summary: "Measures continuous effective dimensionality as the exponential of Shannon entropy over normalized singular values, catching soft directional collapse missed by integer rank and scalar variance."
observations:
  - claim: "Defines effective rank (eRank) as exp(H(p)) where p_k are singular values normalized by their L1 sum, bounding true independent degrees of freedom continuously in [1, min(M, N)]."
    metric: "Closed-form SVD entropy metric invariant to uniform scalar scaling"
    source_url: "https://eurasip.org/Proceedings/Eusipco/Eusipco2007/Papers/a5p-h05.pdf"
    locator: "EUSIPCO 2007 proceedings PDF (EURASIP)"
edges:
  requires: []
  synergizes_with:
    - "p5-darwin-immune-v050"
    - "p5-deep-ttt-silent-collapse"
    - "p5-geometric-decomposition-latent"
    - "p4-epistemic-sybil-resistance"
  conflicts_with: []
  evolved_from: []
labs:
  - "mit-berkeley-academia"
tags:
  - "erank"
  - "singular-values"
  - "entropy"
  - "spectral-foundation"
---

## Problem

Integer matrix rank jumps discontinuously only when a singular value reaches exact zero, and scalar RMS spread stays flat even when 99% of energy concentrates along a single dominant mode. Both metrics miss practical dimensional collapse in multi-model embeddings, TTT memory states, and quantitative factor returns.

## Mechanism

Compute the compact singular value decomposition of centered matrix `M` to obtain singular values `s_1 >= ... >= s_r > 0`:

1. Normalize `p_k = s_k / sum_j(s_j)`.
2. Compute spectral Shannon entropy `H(p) = -sum_k p_k log(p_k)`.
3. Return `eRank(M) = exp(H(p))`.

A matrix of 10 correlated agents with one dominant mode yields `eRank` near `1.0` even if full integer rank remains `10`.

## Tradeoffs & Failure Boundaries

Scale-invariance is a feature for detecting collapse, yet it means operators must pair `eRank` with absolute magnitude/norm checks and Marchenko-Pastur noise-floor bounds to avoid mistaking isotropic white noise for genuine signal diversity.
