---
id: "meta-fair"
name: "Meta AI / FAIR"
category: "frontier-lab"
focus_pillars:
  - "P3"
  - "P5"
primary_url: "https://ai.meta.com/blog/practical-ai-agent-security/"
disclosure_cadence: "Engineering security blogs and open research disclosures"
safety_stance: "Pragmatic structural isolation enforcing the Agents Rule of Two so sessions never combine untrusted input, sensitive data, and external state mutation simultaneously."
summary: "Lab dossier grounded in Meta AI Security disclosure establishing the Agents Rule of Two operational design constraint for tool-using autonomous agents."
signature_artifacts:
  - "Practical AI Agent Security: Agents Rule of Two"
key_techniques:
  - "p3-meta-agents-rule-of-two"
recipes:
  - "zero-trust-signed-mcp-stack"
  - "freehand-minimal-frontier-stack"
updated: "2026-12-20"
observations:
  - claim: "Mandates autonomous sessions hold at most two of: (A) untrusted input processing, (B) sensitive data access, and (C) state change or external communication."
    metric: "Disclosed 2025-10-31 at ai.meta.com"
    source_url: "https://ai.meta.com/blog/practical-ai-agent-security/"
    locator: "Meta AI Security blog"
---

## Research Priorities

The Agents Rule of Two translates classic security-isolation principles into a crisp trilemma check usable by any harness architect before granting MCP or shell permissions.

## Public Signals & Limitations

This v0.1.0 snapshot directly verifies Meta AI Security's Rule of Two disclosure; broader unpublished FAIR internal safety harnesses are outside the indexed primary source set.
