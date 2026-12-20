---
id: "p5-darwin-immune-v050"
title: "BoundaryCore v0.5.0 Cross-Family Spectral Contagion Radar"
pillar: "P5"
category: "spectral-collapse"
era: "2026-12"
evidence_tier: "T2"
verdict: "necessary-at-frontier"
horizon_regimes:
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
summary: "Pure Python stdlib detector combining Roy-Vetterli eRank, principal-angle subspace contagion C_spec, Marchenko-Pastur bulk edge ratios, RMS Spread Illusion alerts, and Unified Rank-per-Dollar pruning with Ed25519 receipts."
proof_cmd: "curl -fsSL https://github.com/Dicoangelo/darwin-immune-compiler/releases/download/v0.5.0/spectral_contagion_report.json | python3 -c \"import sys,json; r=json.load(sys.stdin); print(r.get('schema_version'), r.get('content_sha256'))\""
proof_url: "https://github.com/Dicoangelo/darwin-immune-compiler/releases/tag/v0.5.0"
observations:
  - claim: "Ships zero-dependency Python stdlib implementation of eRank, principal-angle subspace contagion C_spec, Marchenko-Pastur bulk edge ratios, RMS Spread Illusion checks, and Unified Rank-per-Dollar pruning."
    metric: "Schema boundarycore.spectral_radar.v0.1, SHA-256 1724e0b8...25a618 (3 release assets)"
    source_url: "https://github.com/Dicoangelo/darwin-immune-compiler/releases/tag/v0.5.0"
    locator: "Release tag v0.5.0 (spectral_contagion_report.json)"
  - claim: "Cross-family spectral contagion and Rank-per-Dollar analysis documented in Convergence Horizon issue covering echo collapse across multi-model AI fleets and factor baskets."
    metric: "Ed25519-signed cross-family report live HTTP 200"
    source_url: "https://horizon.metaventionsai.com/horizon/2026-12-19-cross-family-spectral-contagion-rank-per-dollar"
    locator: "Horizon Issue #008"
edges:
  requires:
    - "p5-roy-vetterli-effective-rank"
    - "p3-ietf-rfc8032-ed25519"
    - "p3-ietf-rfc8785-jcs"
  synergizes_with:
    - "p5-frontier-alpha-v200"
    - "p5-deep-ttt-silent-collapse"
    - "p4-epistemic-sybil-resistance"
    - "p1-meta-vengine-mlock-lease"
  conflicts_with: []
  evolved_from:
    - "p5-roy-vetterli-effective-rank"
labs:
  - "metaventions-ai"
tags:
  - "boundarycore"
  - "spectral-contagion"
  - "rms-spread-illusion"
  - "rank-per-dollar"
---

## Problem

Multi-model agent fleets and multi-factor trading baskets frequently pay N-times the inference or data cost for models that secretly occupy the same subspace. Scalar RMS spread can even appear healthy while principal angles collapse toward rank-1 groupthink (the RMS Spread Illusion).

## Mechanism

BoundaryCore `v0.5.0` runs pure-stdlib spectral tomography over residual, vote, or return matrices:

1. Compute Roy-Vetterli `eRank` and Marchenko-Pastur bulk edge ratio to separate genuine rank from finite-sample noise.
2. Measure principal-angle subspace contagion `C_spec` across supposedly distinct model families or factor clusters.
3. Flag RMS Spread Illusion whenever raw dispersion stays elevated while normalized spectral rank compresses.
4. Score every fleet member by Unified Rank-per-Dollar to prune redundant spend and seal output in an Ed25519-signed `spectral_contagion_report.json`.

## Tradeoffs & Failure Boundaries

Zero external dependencies simplify audit and offline replay, yet very small windows (`T <= P`) inflate Marchenko-Pastur noise edges and require shrinkage or wider rolling horizons before triggering hard fleet pruning.
