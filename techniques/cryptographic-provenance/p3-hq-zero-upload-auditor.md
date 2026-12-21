---
id: p3-hq-zero-upload-auditor
title: "BoundaryCore Zero-Upload Browser Trace Auditor (hq.metaventionsai.com/audit)"
pillar: P3
category: cryptographic-provenance
era: "2026-12"
evidence_tier: T2
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - oversight-fidelity
symptoms:
  - symlink-bypass
  - silent-livelock
summary: "Browser-side agent trace auditor enforcing HTTP CSP connect-src none and form-action none so JSONL transcripts are WebCrypto SHA-256 hashed and secret-redacted locally with zero bytes uploaded."
proof_cmd: "curl -sI https://hq.metaventionsai.com/audit | grep -i content-security-policy"
proof_url: "https://hq.metaventionsai.com/audit"
observations:
  - claim: "Live endpoint enforces strict Content-Security-Policy blocking outbound network egress and form submissions while auditing traces client-side."
    metric: "HTTP 200 with CSP connect-src 'none' and form-action 'none'; 0 bytes uploaded"
    source_url: "https://hq.metaventionsai.com/audit"
    locator: "Live endpoint HTTP headers (hq.metaventionsai.com/audit)"
  - claim: "Local WebCrypto SHA-256 digesting and secret redaction run wholly inside the user browser sandbox."
    metric: "Zero-upload client-side JSONL verification"
    source_url: "https://hq.metaventionsai.com/audit"
    locator: "Live endpoint https://hq.metaventionsai.com/audit"
edges:
  requires: []
  synergizes_with:
    - p3-ietf-rfc8032-ed25519
    - p3-ietf-rfc8785-jcs
    - p1-meta-vengine-mlock-lease
    - p3-agents-tamper-own-traces
    - p3-ai-hulud-pre-trust-hook-firewall
    - p5-darwin-immune-v050
    - p5-frontier-alpha-v200
    - p6-horizon-issues-003-009
    - p6-empirical-harness-tax-telemetry
  conflicts_with: []
  evolved_from: []
labs:
  - metaventions-ai
tags:
  - zero-upload
  - csp
  - webcrypto
  - trace-auditor
  - boundarycore
---

## Mechanism

Rather than asking operators to upload sensitive agent transcripts containing credentials and proprietary source code to a SaaS auditor, the server delivers a static browser app locked down by HTTP Content-Security-Policy headers (connect-src 'none', form-action 'none'). Users verify the egress ban directly via curl -sI before dropping local JSONL files for in-memory SHA-256 hashing, secret redaction, and loop-signature inspection.

## Model-7 Operational Implications

Solves the confidentiality barrier stalling external safety audits of Model-7 coding logs: teams gain reproducible, tamper-evident compliance checks without expanding their data-exfiltration trust boundary to an external telemetry vendor.

## Failure Modes & Gotchas

Client-side CSP guarantees hold only for the fetched page session in a compliant browser; compromised browser extensions or malicious cached builds can bypass UX trust. Because zero bytes leave the device, cross-fleet incident aggregation requires users to export redacted digests voluntarily.
