---
id: "zero-trust-signed-mcp-stack"
title: "Zero-Trust Signed MCP & Offline Browser Auditor Stack"
pillar_focus:
  - "P3"
  - "P4"
  - "P5"
horizon_regime: "multi-turn-session"
evidence_tier: "T1"
lab_id: "metaventions-ai"
repo_url: "https://hq.metaventionsai.com/audit"
summary: "Hardens tool-using MCP deployments with pre-mount package scanning, Meta Rule of Two isolation, CaMeL capability separation, first-party permission pinning, RFC 8785 + Ed25519 receipts, and zero-upload browser audits."
techniques:
  - "p3-snyk-agent-scan"
  - "p3-malicious-mcp-packages"
  - "p3-meta-agents-rule-of-two"
  - "p3-camel-prompt-injection-design"
  - "p5-aggregate-calibration-forging"
  - "p3-ietf-rfc8785-jcs"
  - "p3-ietf-rfc8032-ed25519"
  - "p3-hq-zero-upload-auditor"
  - "p6-swelsp-symbol-indexed"
tradeoffs:
  - "First-party decision pinning increases human escalation prompts on novel sensitive operations."
  - "Pre-mount MCP scanning and JCS signing add minor deployment pipeline latency."
avoid_symptoms:
  - "symlink-bypass"
  - "circular-eval-overfit"
  - "steganographic-collusion"
proof_cmd: "curl -sI https://hq.metaventionsai.com/audit | grep -i content-security-policy"
updated: "2026-12-20"
observations:
  - claim: "Blocks poisoned MCP manifests, advisory-channel permission forging (42/76 -> 0/76 exfiltration), and trace uploads via CSP connect-src none."
    metric: "0/76 AgentDojo exfiltration under first-party decision defense"
    source_url: "https://arxiv.org/abs/2612.26080"
    locator: "Abstract"
---

## Architecture Notes

Scan every third-party MCP server before mounting (`p3-snyk-agent-scan`, `p3-malicious-mcp-packages`), isolate privileged/quarantined contexts (`p3-camel-prompt-injection-design`, `p3-meta-agents-rule-of-two`), resolve permissions strictly against first-party pinned records (`p5-aggregate-calibration-forging`), commit RFC 8785 + Ed25519 logs, and audit transcripts locally inside `p3-hq-zero-upload-auditor`.

## Deployment Checklist

- Run `agent-scan` inside CI on every MCP server version bump.
- Verify no untrusted retrieval index feeds the tool auto-approval confidence gate.
- Confirm CSP `connect-src 'none'` and `form-action 'none'` headers on audit UI.
