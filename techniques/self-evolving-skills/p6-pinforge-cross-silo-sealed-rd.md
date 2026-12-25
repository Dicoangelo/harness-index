---
id: p6-pinforge-cross-silo-sealed-rd
title: "PinForge v1.6.0: Cross-Silo Sealed R&D Compiler & Hook-Safe qLDPC Schedule Registry"
pillar: P6
category: self-evolving-skills
era: "2026-12"
evidence_tier: T1
verdict: scales-up
horizon_regimes:
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - invariant-retention
  - token-efficiency
symptoms:
  - circular-eval-overfit
  - intent-lineage-drift
summary: "Runs deterministic cross-silo R&D benchmarks (C++17 qLDPC Cavity-OSD + 7B Triton/MLX KV-cache) backed by an append-only Ed25519 + RFC 6962 Merkle receipt ledger and Lean-verified hook-safe depth-7 BB schedules."
proof_cmd: "curl -fsSL https://api.github.com/repos/Dicoangelo/pinforge/releases/tags/v1.6.0 | node -e \"const d=JSON.parse(require('fs').readFileSync(0,'utf8')); if(d.tag_name!=='v1.6.0') process.exit(1); console.log('VERIFIED', d.tag_name, d.html_url)\""
proof_url: "https://github.com/Dicoangelo/pinforge/releases/tag/v1.6.0"
observations:
  - claim: "PinForge v1.6.0 back-ports SeamForge's Lean-verified hook-safe depth-7 BB schedule (SEAMFORGE_V03_OPT_SCHEDULE) cutting logical block error p_L by 1.27x-5.90x across 1,350,000 live C++17 decoded shots while preserving 12/12 VALID Ed25519 + RFC 6962 Merkle sealed receipts and 58/58 passing pytest checks."
    metric: "1.27x-5.90x p_L reduction across 1.35M shots; 12/12 Merkle receipts VALID; 58/58 pytest pass"
    source_url: "https://github.com/Dicoangelo/pinforge/releases/tag/v1.6.0"
    locator: "Release tag v1.6.0"
  - claim: "PinForge's cross-silo qLDPC Cavity-OSD and 7B KV-cache benchmark lineage is archived with a permanent Zenodo DOI and documented in The Convergence Horizon Issue #011."
    metric: "Zenodo DOI 10.5281/zenodo.25546559; Horizon Issue #011"
    source_url: "https://doi.org/10.5281/zenodo.25546559"
    locator: "Zenodo software archive"
  - claim: "Convergence Horizon Issue #011 documents the cross-silo compiler connecting C++17 qLDPC Cavity-OSD decoding with 7B Triton/MLX KV-cache eviction."
    metric: "Horizon Issue #011 live dispatch"
    source_url: "https://horizon.metaventionsai.com/horizon/2026-12-22-cross-silo-compiler-qldpc-cavity-osd-dc-kv-cache"
    locator: "The Convergence Horizon Issue #011"
edges:
  requires:
    - p3-ietf-rfc8032-ed25519
    - p3-ietf-rfc8785-jcs
  synergizes_with:
    - p6-alphaevolve-discovery
    - p3-seamforge-formal-physical-compiler
    - p5-proof-carrying-scientific-quant-verification
    - p1-pindrop-cryptographic-context-capsules
  conflicts_with: []
  evolved_from:
    - p6-alphaevolve-discovery
labs:
  - metaventions-ai
tags:
  - pinforge
  - qldpc
  - kv-cache
  - sealed-ledger
  - cross-silo
  - cavity-osd
aliases:
  - pinforge
  - cavity-osd
  - sealed-rd-ledger
---

## Mechanism

PinForge structures autonomous algorithmic R&D around versioned, named parameter registries (such as `SEAMFORGE_V03_OPT_SCHEDULE`, `IBM_BRAVYI_NATURE2024_SCHEDULE`, and `LEGACY_V15_DEPTH7_SCHEDULE`) paired with an append-only Ed25519 + RFC 6962 Merkle ledger (`pinforge verify-ledger`). New discoveries become the default for fresh runs without mutating historical scripts, preserving 100% bit-for-bit reproducibility across prior sealed receipts.

## Model-7 Operational Implications

Demonstrates how self-evolving coding and scientific harnesses can adopt stronger formally verified heuristics over time while maintaining backwards-compatible regression suites and cryptographic provenance over every benchmark claim.

## Failure Modes & Gotchas

Preserving legacy defaults alongside promoted schedules increases surface area in configuration registries and requires automated CI regression tests covering both historical and upgraded schedules to prevent silent drift.
