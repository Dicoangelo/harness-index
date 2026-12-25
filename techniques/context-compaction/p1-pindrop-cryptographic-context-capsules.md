---
id: p1-pindrop-cryptographic-context-capsules
title: "PinDrop v1.0.0: Cryptographic LLM Context Capsules & Pre-Trust Repo Firewall"
pillar: P1
category: context-compaction
era: "2026-12"
evidence_tier: T2
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - invariant-retention
  - token-efficiency
  - audit-verifiability
symptoms:
  - post-compaction-amnesia
  - pre-trust-hook-poisoning
  - symlink-bypass
summary: "Packs session state into <8 KB RFC 8032 Ed25519 + RFC 6962 Merkle context capsules at PreCompact hook boundaries while scanning incoming repos for invisible Unicode, prompt injection, and pre-trust hook poisoning."
proof_cmd: "curl -fsSL https://api.github.com/repos/Dicoangelo/pindrop/releases/tags/v1.0.0 | node -e \"const d=JSON.parse(require('fs').readFileSync(0,'utf8')); if(d.tag_name!=='v1.0.0') process.exit(1); console.log('VERIFIED', d.tag_name, d.html_url)\""
proof_url: "https://github.com/Dicoangelo/pindrop/releases/tag/v1.0.0"
observations:
  - claim: "PinDrop v1.0.0 ships a local CLI and offline 5-workspace Web Studio producing <8 KB RFC 8032 Ed25519 + RFC 6962 Merkle context capsules with a PreCompact hook, invisible-Unicode/injection/repo firewall, and DuckDB arXiv bridge."
    metric: "<8 KB signed capsules; release tag v1.0.0 (HTTP 200 live)"
    source_url: "https://github.com/Dicoangelo/pindrop/releases/tag/v1.0.0"
    locator: "Release tag v1.0.0"
  - claim: "PinDrop v1.0.0 is permanently archived under a citable DataCite Zenodo DOI for offline reproducibility."
    metric: "Zenodo DOI 10.5281/zenodo.25546565"
    source_url: "https://doi.org/10.5281/zenodo.25546565"
    locator: "Zenodo software archive v1.0.0"
edges:
  requires:
    - p3-ietf-rfc8032-ed25519
    - p3-ietf-rfc8785-jcs
  synergizes_with:
    - p1-meta-vengine-mlock-lease
    - p1-hinge-compaction-boundaries
    - p3-ai-hulud-pre-trust-hook-firewall
    - p3-hq-zero-upload-auditor
    - p6-pinforge-cross-silo-sealed-rd
  conflicts_with: []
  evolved_from:
    - p1-meta-vengine-mlock-lease
labs:
  - metaventions-ai
tags:
  - pindrop
  - context-capsules
  - precompact
  - ed25519
  - merkle
  - repo-firewall
aliases:
  - pindrop
  - context-capsules
  - precompact-firewall
---

## Mechanism

Before a coding agent compacts or rotates its active context window, PinDrop intercepts the `PreCompact` boundary, extracts canonical decisions, file hashes, and open constraints into a compact `<8 KB` capsule, computes an RFC 6962 SHA-256 Merkle root across capsule segments, and signs the canonical RFC 8785 JCS payload with RFC 8032 Ed25519. Simultaneously, a pre-trust repository scanner blocks invisible Unicode smuggling, prompt-injection payloads, and untrusted repository hook poisoning before files enter context.

## Model-7 Operational Implications

Replaces lossy prose summaries with portable, cryptographically verifiable handoff capsules that survive across model switches, IDE restarts, and multi-agent delegation without trusting remote telemetry.

## Failure Modes & Gotchas

Capsules guarantee byte commitment and tamper detection, not that the chosen <8 KB summary captures every subtle implicit requirement. Strict size caps require disciplined pruning of noisy logs so pinned invariants remain within budget.
