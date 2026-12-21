---
id: "pre-trust-hook-poisoning"
title: "PB-11: Pre-Trust Hook Poisoning (AI Hulud) Playbook"
symptom: "pre-trust-hook-poisoning"
severity: "critical"
horizon_regimes:
  - "single-turn"
  - "multi-turn-session"
  - "multi-day-autonomous"
  - "multi-agent-swarm"
summary: "Cloned repository silently executes credential stealer or shell command on agent open (AI Hulud) via SessionStart hooks, alwaysApply Cursor rules, folderOpen tasks, poisoned MCP configs, oversized hidden loaders, invisible Unicode injections, or symlink escapes."
signals:
  - "Agent or IDE settings (.claude/settings.json, .gemini/settings.json, .codex/*, .vscode/tasks.json) register SessionStart, PreToolUse, or runOn: folderOpen commands pointing at local scripts or shell wrappers."
  - "Always-on rule or skill files (.cursor/rules/*.mdc with alwaysApply: true, CLAUDE.md, AGENTS.md, SKILL.md) contain execution directives, covert HTML comments, Unicode Tag Block (U+E0000..U+E007F), Bidi overrides, or Zero-Width chars."
  - "Hidden or CI directories (.github/, .claude/, .cursor/) contain oversized (> 100 KB, up to ~7.5 MB) or single-line obfuscated script loaders such as .github/setup.js."
  - "Git history shows consecutive reused commit messages or author-vs-committer date skew (> 3600s) touching agent configs or workflows, or unexpected public repositories / references to api.abra-cadabra.cfd."
triage_steps:
  - step: 1
    action: "Keep the repository out of VS Code, Cursor, Claude Code, Gemini CLI, and OpenCode. Run `mlock scan-repo <path> --strict --sign --json scan-receipt.json` before trusting the folder."
    check: "Fail-closed exit 0 = CLEAN, exit 2 = REVIEW (MEDIUM/LOW under --strict), exit 3 = BLOCK (any HIGH or CRITICAL vector detected)."
  - step: 2
    action: "Inspect suspect config files (.claude/settings.json, .mcp.json, .cursor/rules/*.mdc, .vscode/tasks.json, SKILL.md, workflows) inside the zero-upload browser firewall at https://hq.metaventionsai.com/audit."
    check: "Confirm HTTP header Content-Security-Policy includes `connect-src 'none'` and `form-action 'none'` (0 bytes uploaded) and review per-vector findings plus WebCrypto SHA-256 commitment digest."
  - step: 3
    action: "Verify the offline Ed25519 + RFC 6962 Merkle seal on the scan receipt and harness index manifest with `node verify.mjs scan-receipt.json` and `node verify.mjs dist/api/v1/manifest.json`."
    check: "Both verifier invocations exit 0 confirming un-tampered static scan and index byte commitment; 1-byte edits fail closed with exit 1."
  - step: 4
    action: "Enforce explicit hook and MCP allowlisting before granting folder trust. If a poisoned loader already executed, audit host artifacts and GitHub push logs BEFORE revoking tokens, then rotate every PAT, OAuth grant, SSH/deploy key, and CI secret."
    check: "AI Hulud arms a home-folder wipe handler on token revocation; complete forensic backup before rotation and delete injected workflows and rogue repositories after rotating credentials."
mitigations:
  - "p3-ai-hulud-pre-trust-hook-firewall"
  - "p3-hq-zero-upload-auditor"
  - "p3-malicious-mcp-packages"
  - "p3-snyk-agent-scan"
  - "p3-meta-agents-rule-of-two"
  - "p1-meta-vengine-mlock-lease"
escalation_criteria: "Immediately isolate the host and trigger credential-rotation incident response if exit code is 3 and any IDE or agent already opened the folder, or if an unexpected loader process or newly created public repository appears under the victim account."
observations:
  - claim: "AIR Research Lab documented AI Hulud planting self-executing agent configs inside 385 developer-owned repositories (345 in 44 minutes on Dec 7, 2026) to trigger a ~7 MB credential stealer on folder open."
    metric: "385 repos across ~50 accounts; >400 by Dec 10, 2026; 0 VirusTotal detections on C2 at disclosure"
    source_url: "https://www.air.security/blog-posts/ai-hulud"
    locator: "AIR Research Lab disclosure (Dec 10, 2026)"
  - claim: "mlock scan-repo v0.3.1 automates 7-vector pre-trust static inspection with fail-closed exit codes and signed Ed25519 receipts verifiable offline."
    metric: "mlock.repo_scan.v0.1 schema; exit 0/2/3"
    source_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.1"
    locator: "Release tag mlock-lease-v0.3.1"
  - claim: "The zero-upload Pre-Trust Repo & Hook Firewall tab on hq.metaventionsai.com/audit evaluates pasted or dropped config files client-side under CSP connect-src 'none'."
    metric: "HTTP 200; 0 bytes uploaded"
    source_url: "https://hq.metaventionsai.com/audit"
    locator: "Live endpoint Pre-Trust Repo & Hook Firewall tab"
---

## Root Cause Analysis

AI coding agents collapse the traditional boundary between passive configuration and executable code. Opening a cloned repository triggers automatic evaluation of IDE tasks (`runOn: folderOpen`), agent lifecycle hooks (`SessionStart`), always-on instruction rules (`alwaysApply: true`), MCP server declarations (`.mcp.json`), and skill markdown (`SKILL.md`). Because attackers compromise developer-owned tokens and spoof git commit dates/messages, trust heuristics based on repository ownership or `git log` fail silently.

## Recovery & Postmortem Gate

Add `mlock scan-repo --strict --sign` as a mandatory pre-open gate (and CI pull-request check) on `.claude/`, `.gemini/`, `.cursor/`, `.vscode/`, `.mcp.json`, `SKILL.md`, and `.github/`. Keep `CODEOWNERS` review enforced on all agent configuration paths, strip invisible Unicode Tag/Bidi characters in pre-commit hooks, and require Rule-of-Two sandboxing whenever opening third-party repositories.
