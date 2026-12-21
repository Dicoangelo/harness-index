---
id: p3-post-quantum-pre-q-day-transition
title: "Post-Quantum Pre-Q-Day Transition & AI Cryptanalysis Boundary"
pillar: P3
category: cryptographic-provenance
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - invariant-retention
symptoms:
  - symlink-bypass
  - pre-trust-hook-poisoning
summary: "Separates physically impossible galactic lattice attacks from urgent operational Pre-Q-Day migration risks: thermodynamic bounds keep NIST ML-KEM/ML-DSA practically intact, while Chrome/Edge/Safari P-256 CA distrust (March 15, 2027) and week-one AI cryptanalysis breaking 89/119 NGCC candidates mandate immediate PQC readiness and rejection of unvetted custom primitives."
observations:
  - claim: "Thermodynamic resource bounds prove Anthropic's Nov 30 quasi-polynomial quantum algorithm for integral and module lattices cannot be physically executed within the cosmic event horizon over 10^14 years at any lattice rank where it beats classical heuristics (m ~ 6000), leaving NIST ML-KEM and ML-DSA practically secure."
    metric: "Exceeds cosmic energy budget at m~86 (CMB bath) and m~210 (de Sitter horizon + horizon entropy), plus quantum speed limit at m=246 vs m~6000 classical advantage threshold"
    source_url: "https://arxiv.org/abs/2612.02416"
    locator: "Abstract (arXiv:2612.02416v2)"
  - claim: "Pre-Q-Day Watch tracks both classical key-exchange exposure and P-256 CA certificate chain exposure daily across 15,103 websites following NSA post-quantum warnings and Chrome/Edge/Safari decisions to distrust P-256 CA chains starting March 15, 2027."
    metric: "32.3% of reachable sites still on classical key exchange and 3,307 sites (incl. www.google.com) still on P-256 CA chains on Dec 14, 2026 (down by only 4 in week 1)"
    source_url: "https://arxiv.org/abs/2612.25886"
    locator: "Abstract (arXiv:2612.25886v1)"
  - claim: "Within the first 7 days after publication of China's 119 first-round NGCC cryptographic candidates, AI-assisted cryptanalysis workflows exposed widespread critical flaws escalating from implementation bugs to reproduced design-level key recovery."
    metric: "191 active flaws (78 Critical) across 89/119 candidates in 7 days (110 issues / 47 Critical independently verified by author agentic workflow)"
    source_url: "https://arxiv.org/abs/2612.20473"
    locator: "Abstract (arXiv:2612.20473v1)"
edges:
  requires:
    - p3-nist-fips-204-mldsa
  synergizes_with:
    - p3-ietf-rfc8032-ed25519
    - p3-ietf-rfc8785-jcs
    - p3-hq-zero-upload-auditor
    - p3-agents-tamper-own-traces
    - p3-capproof-execution-lease
  conflicts_with: []
  evolved_from:
    - p3-nist-fips-204-mldsa
labs:
  - independent-researchers
  - mit-berkeley-academia
tags:
  - t077
  - post-quantum
  - pre-q-day
  - ml-dsa
  - ml-kem
  - p-256-distrust
  - ai-cryptanalysis
  - ngcc
  - thermodynamic-bounds
---

## Problem

Agent harnesses that sign provenance manifests, verify remote MCP endpoints, and store long-lived audit receipts face two simultaneous cryptographic shocks in December 2026: (1) viral fear over asymptotic "galactic" quantum lattice algorithms risking premature abandonment of standardized NIST lattice cryptography, and (2) concrete operational urgency as browsers set hard deadlines to distrust classical P-256 CA chains (March 15, 2027) while autonomous AI cryptanalysis agents break newly proposed cryptographic primitives in days.

## Mechanism

Anchor harness cryptographic hygiene on three primary-source empirical boundaries:

1. **Stay on Standardized NIST Lattices (`ML-KEM` / `ML-DSA`):** Ralf Riedinger (`arXiv:2612.02416`) quantifies the Landauer `k_B T ln 2` energy, cosmic horizon entropy, and quantum speed limit of Anthropic's quasi-polynomial integral/module lattice algorithm over `10^14` years. Physical limits fail at lattice rank `m ~ 86` (CMB bath), `m ~ 210` (de Sitter horizon), and `m = 246` (quantum speed limit), far below the `m ~ 6000` classical heuristic crossover. Standard FIPS 204 `ML-DSA-65` and `ML-KEM` remain intact unless future algorithms cut central-series depth by at least half.
2. **Audit Both Key Exchange and CA Chains Ahead of March 15, 2027:** Mengxiao Wang and Nitesh Saxena (`arXiv:2612.25886`) show standard post-quantum trackers miss CA authentication chains. On Dec 14, 2026, `32.3%` of reachable sites among `15,103` monitored domains still used classical key exchange and `3,307` sites remained on P-256 CA chains scheduled for Chrome/Edge/Safari distrust on March 15, 2027. Agent TLS clients, MCP servers, and webhook sinks must audit full browser-equivalent certificate chains, not leaf certificates or key exchange alone.
3. **Forbid Novel Unvetted Primitives Under AI Cryptanalysis:** Markku-Juhani O. Saarinen (`arXiv:2612.20473`) documents `191` active flaws (`78` Critical: universal forgeries, signing-key recovery, trivial hash collisions, broken implicit rejection) across `89/119` Chinese NGCC first-round candidates in just `7` days (`110` issues / `47` Critical found by the author's agentic workflow), proving that bespoke or early-round cryptographic schemes collapse immediately under autonomous AI cryptanalysis.

## Tradeoffs & Failure Boundaries

Hybrid Ed25519 + `ML-DSA-65` signing preserves backward compatibility while eliminating harvest-now-forge-later risk, at the cost of kilobyte-scale signature payloads (`~3.3 KB` vs `64 B`) and browser WebCrypto library maturity gaps (`post-quantum-mldsa65-runtime-signing-overhead`). Thermodynamic impossibility bounds apply specifically to the published algorithm parameterization and require re-evaluation if asymptotic central-series depth drops by `>=50%`.
