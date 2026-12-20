---
id: ed25519-jcs-merkle-seal
title: "Ed25519 + RFC 8785 JCS + Merkle Seal"
pillar: P3
category: cryptographic-provenance
era: "2024-2026"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - single-turn
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - invariant-retention
symptoms:
  - intent-lineage-drift
  - symlink-bypass
summary: "Canonicalizes structured harness manifests with RFC 8785 JCS, commits corpus files into a domain-separated 0x00/0x01 SHA-256 Merkle root, and signs the digest with deterministic RFC 8032 Ed25519 while reserving ML-DSA-65."
proof_cmd: "node verify.mjs dist/api/v1/manifest.json"
proof_url: "https://github.com/Dicoangelo/harness-index"
observations:
  - claim: "RFC 8032 specifies deterministic Ed25519 digital signatures over arbitrary byte messages using Curve25519 and SHA-512."
    metric: "128-bit classical security, 64-byte signature, 32-byte public key"
    source_url: "https://www.rfc-editor.org/rfc/rfc8032"
    locator: "Section 5.1, Ed25519"
  - claim: "RFC 8785 specifies deterministic JSON Canonicalization Scheme (JCS) sorting object member names by UTF-16 code units."
    metric: "Deterministic canonical byte representation across runtimes"
    source_url: "https://www.rfc-editor.org/rfc/rfc8785"
    locator: "Section 3.2.3, Sorting of Object Properties"
  - claim: "NIST FIPS 204 standardizes ML-DSA lattice-based post-quantum digital signatures reserved for hybrid upgrade paths."
    metric: "ML-DSA-65 parameter set (FIPS 204)"
    source_url: "https://csrc.nist.gov/pubs/fips/204/final"
    locator: "Section 4, Parameter Sets"
edges:
  requires: []
  synergizes_with:
    - context-compaction-livelock-guard
    - marchenko-pastur-spectral-radar
  conflicts_with: []
  evolved_from: []
labs:
  - metaventions-ai
tags:
  - seed
  - ed25519
  - jcs
  - merkle
  - provenance
---

## Problem

Autonomous harnesses generate manifests, tool traces, and evaluation artifacts that can be silently modified between generation and audit if committed with plain ad-hoc JSON hashes.

## Mechanism

Serialize payload objects using RFC 8785 JCS, compute domain-separated RFC 6962 Merkle leaves (`0x00 || leaf`) and internal nodes (`0x01 || left || right`), and verify signatures offline with RFC 8032 Ed25519 and symlink-safe CLI path checks.

## Tradeoffs & Failure Boundaries

A cryptographic seal proves byte commitment only; it does not attest that claims inside a document are empirically true or that external cited URLs remain reachable.
