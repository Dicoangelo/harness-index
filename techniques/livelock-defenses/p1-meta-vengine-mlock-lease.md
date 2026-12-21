---
id: p1-meta-vengine-mlock-lease
title: "meta-vengine mlock-lease v0.3.0: Cryptographic Compaction Leases and SIGTHRASH v2"
pillar: P1
category: livelock-defenses
era: "2026-12"
evidence_tier: T2
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - invariant-retention
  - loop-safety
  - audit-verifiability
symptoms:
  - silent-livelock
  - post-compaction-amnesia
  - symlink-bypass
summary: "Bundles compaction leases, SIGTHRASH v2 cycle guards, and a zero-dependency offline verifier (verify.mjs) backed by six SHA256-checksummed RFC 8785 and RFC 8032 proof artifacts."
proof_cmd: "curl -fsSL https://github.com/Dicoangelo/meta-vengine/releases/download/mlock-lease-v0.3.0/universal_lossless_bundle.json -o /tmp/bundle.json && curl -fsSL https://github.com/Dicoangelo/meta-vengine/releases/download/mlock-lease-v0.3.0/verify.mjs -o /tmp/verify.mjs && node /tmp/verify.mjs /tmp/bundle.json"
proof_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.0"
observations:
  - claim: "Release mlock-lease-v0.3.0 ships six SHA256-checksummed verification assets including a zero-dependency offline Node.js verifier."
    metric: "6 assets: demo_bundle.json, live_audit_report.json, multi_harness_audit.json, universal_lossless_bundle.json, SHA256SUMS, verify.mjs"
    source_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.0"
    locator: "Release tag mlock-lease-v0.3.0"
  - claim: "Cryptographic lease bundles commit pinned working-set invariants across context compaction using RFC 8785 canonical JSON and RFC 8032 Ed25519 while checking symlink bypasses."
    metric: "Offline exit-0 verification via node verify.mjs universal_lossless_bundle.json"
    source_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.0"
    locator: "Release tag mlock-lease-v0.3.0 (README & verify.mjs)"
edges:
  requires:
    - p3-ietf-rfc8032-ed25519
    - p3-ietf-rfc8785-jcs
  synergizes_with:
    - p1-self-induced-livelock
    - p1-proxiima-fapg-memory
    - p3-hq-zero-upload-auditor
    - p3-ai-hulud-pre-trust-hook-firewall
    - p5-darwin-immune-v050
    - p6-perdura-runtime-keeps-state
    - p6-horizon-issues-003-009
    - p6-empirical-harness-tax-telemetry
  conflicts_with:
    - p1-marginal-utility-gating
  evolved_from:
    - p1-memgpt-virtual-context
labs:
  - metaventions-ai
tags:
  - mlock-lease
  - boundarycore
  - sigthrash
  - verify-mjs
  - rfc8785
  - ed25519
---

## Mechanism

Just as POSIX mlock pins critical virtual-memory pages against swap eviction, mlock-lease binds invariant records, active file hashes, and stop conditions to signed leases that survive compaction sweeps. SIGTHRASH v2 monitors repeated post-compaction re-read patterns to trip a deterministic halt before token runaway. Each bundle is canonicalized with RFC 8785 JCS, signed with Ed25519, and checked offline with verify.mjs including realpath symlink-escape checks.

## Model-7 Operational Implications

Provides a concrete, zero-trust runtime primitive for enforcing Model-7 compaction hygiene across heterogeneous agent harnesses without trusting the model or vendor telemetry. Any third-party auditor can download the bundle and verify hash integrity and signature validity offline in milliseconds.

## Failure Modes & Gotchas

Pinned leases consume reserved context bytes on every turn; over-pinning shrinks working headroom and can itself reduce usable context unless bounded strictly to invariants. The verifier proves cryptographic commitment and structural non-tampering of the bundle, not semantic optimality of the pinned working set.
