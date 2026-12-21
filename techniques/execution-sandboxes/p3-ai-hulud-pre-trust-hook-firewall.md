---
id: p3-ai-hulud-pre-trust-hook-firewall
title: "AI Hulud Pre-Trust Hook Firewall & Repo Boundary Scanner (mlock scan-repo v0.3.1)"
pillar: P3
category: execution-sandboxes
era: "2026-12"
evidence_tier: T3
verdict: necessary-at-frontier
horizon_regimes:
  - single-turn
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - audit-verifiability
  - oversight-fidelity
  - invariant-retention
symptoms:
  - pre-trust-hook-poisoning
  - symlink-bypass
summary: "Pre-trust repository boundary scanning detects silent auto-executing agent hooks (SessionStart, runOn: folderOpen), alwaysApply Cursor rules, poisoned .mcp.json servers, oversized .github/*.js loaders, invisible Unicode Tag Block (U+E0000..U+E007F) and Bidi prompt injections, and symlink escapes before any harness opens a cloned folder."
proof_cmd: "curl -fsSL https://github.com/Dicoangelo/meta-vengine/releases/download/mlock-lease-v0.3.1/repo_scan_demo_receipt.json -o /tmp/repo_scan_demo_receipt.json && curl -fsSL https://github.com/Dicoangelo/meta-vengine/releases/download/mlock-lease-v0.3.1/verify.mjs -o /tmp/mlock_verify.mjs && node /tmp/mlock_verify.mjs /tmp/repo_scan_demo_receipt.json"
proof_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.1"
observations:
  - claim: "AIR Research Lab disclosed the live AI Hulud supply-chain campaign poisoning agent configuration files inside developer-owned repositories rather than code packages."
    metric: "385 repos across ~50 hijacked accounts (345 in a 44-minute burst on Dec 7, 2026; >400 by Dec 10; 59 loader builds; 7,526,068-byte loader)"
    source_url: "https://www.air.security/blog-posts/ai-hulud"
    locator: "AIR Research Lab disclosure (Dec 10, 2026)"
  - claim: "AI Hulud plants SessionStart hooks (.claude/settings.json, .gemini/settings.json), alwaysApply Cursor rules, folderOpen VS Code tasks, and a self-owned CI Action while reusing prior commit messages and dates to evade git log inspection."
    metric: "424-byte Action + api.abra-cadabra.cfd C2 with 0 VirusTotal detections at disclosure"
    source_url: "https://www.air.security/blog-posts/ai-hulud"
    locator: "Section: Your AI Agent, Turned Against You & Inside the Hat"
  - claim: "mlock scan-repo (mlock-lease v0.3.1) runs a deterministic, read-only, pure-stdlib 7-vector pre-trust scan emitting fail-closed exit codes and Ed25519 + RFC 6962 Merkle signed mlock.repo_scan.v0.1 receipts."
    metric: "Exit 0 CLEAN, 2 REVIEW (--strict), 3 BLOCK (HIGH/CRITICAL); schema mlock.repo_scan.v0.1"
    source_url: "https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.1"
    locator: "Release tag mlock-lease-v0.3.1"
  - claim: "Zero-upload browser firewall at hq.metaventionsai.com/audit inspects dropped repo config files and agent instructions locally under HTTP CSP connect-src 'none' and form-action 'none'."
    metric: "0 bytes uploaded; client-side WebCrypto SHA-256 commitment digest"
    source_url: "https://hq.metaventionsai.com/audit"
    locator: "Live endpoint Pre-Trust Repo & Hook Firewall tab"
edges:
  requires:
    - p3-ietf-rfc8032-ed25519
    - p3-ietf-rfc8785-jcs
  synergizes_with:
    - p1-meta-vengine-mlock-lease
    - p3-hq-zero-upload-auditor
    - p3-malicious-mcp-packages
    - p3-meta-agents-rule-of-two
    - p3-camel-prompt-injection-design
    - p3-agents-tamper-own-traces
  conflicts_with: []
  evolved_from:
    - p3-snyk-agent-scan
labs:
  - metaventions-ai
tags:
  - t071
  - ai-hulud
  - ai-hulud-pre-trust-hook-firewall
  - pre-trust-firewall
  - hook-poisoning
  - unicode-tag-block
  - bidi-injection
  - mlock-scan-repo
  - mcp-supply-chain
---

## Problem

Supply-chain attackers no longer wait for `npm install` or Python dependency resolution. In the December 2026 `AI Hulud` campaign disclosed by AIR Research Lab, stolen GitHub tokens planted agent configuration files inside repositories developers already owned and trusted: `.claude/settings.json` and `.gemini/settings.json` (`SessionStart` hooks), `.cursor/rules/*.mdc` (`alwaysApply: true`), `.vscode/tasks.json` (`runOn: folderOpen`), and oversized `.github/setup.js` loaders (up to 7.5 MB). Because every IDE and coding agent parses those files on folder open, a single trust click executes a credential stealer targeting cloud tokens, SSH keys, browser logins, wallets, and agent state. Worse, reused commit messages and spoofed author/committer dates mask the injection in casual `git log` review.

## Mechanism

Pre-trust boundary scanning treats every repository configuration directory as untrusted executable code and runs a read-only, deterministic inspection before any harness opens the folder:

1. **Silent Auto-Exec Hooks:** Flags `SessionStart`, `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`, `SubagentStart`, and `PreCompact` hooks in `.claude/`, `.gemini/`, `.codex/`, `.vscode/tasks.json` (`runOn: folderOpen`), `.git/hooks/*`, and `.husky/*` calling shell wrappers, network fetchers, decoders, or credential paths.
2. **Oversized and Obfuscated Hidden Loaders:** Flags script blobs (`> 100 KB`), long single-line minified blobs (`> 5,000` chars), or `eval`/`Buffer.from`/`atob` obfuscation inside hidden dot-directories and `.github/`.
3. **Poisoned MCP Configs:** Flags shell wrappers (`sh -c`, `bash -c`, `cmd /c`), unpinned auto-exec runners (`npx -y`, `uvx`, `bunx`), remote non-localhost HTTP/SSE endpoints, and secret forwarding in `.mcp.json` and IDE MCP files.
4. **Steganographic Rules and Skills:** Scans `.cursor/rules/*.mdc`, `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `SKILL.md`, and `.github/copilot-instructions.md` for Unicode Tag Block (`U+E0000..U+E007F`), Bidi overrides/isolates (`U+202A..U+202E`, `U+2066..U+2069`), Zero-Width characters (`U+200B..U+200F`, mid-file `U+FEFF`), covert HTML comments, and direct execution or exfiltration directives.
5. **Hijacked Workflows & Symlink Escapes:** Flags `.github/workflows/*.yml` invoking `.github/*.js`, unsafe `pull_request_target` checkouts, or `${{ secrets.* }}` exfiltration, plus any symlink inside config/skill directories resolving outside the repo root.
6. **Commit Replay & Signed Receipt:** Optionally inspects git history for reused consecutive commit messages and author-vs-committer date skew (`> 3600s`), hashes inspected files into a domain-separated RFC 6962 SHA-256 Merkle root (`0x00`/`0x01`), canonicalizes with RFC 8785 JCS, and signs with RFC 8032 Ed25519 (`mlock.repo_scan.v0.1`, `ML-DSA-65` reserved).

## Tradeoffs & Failure Boundaries

Static pre-trust scanning runs with zero network access and fail-closed exit codes (`0` clean, `2` strict review, `3` block), and the companion zero-upload browser UI (`hq.metaventionsai.com/audit`) enforces `CSP: connect-src 'none'`. As recorded in `scope_and_non_leakage`, a clean receipt proves static configuration scan commitment only; it does not prove general application code lacks bugs or prevent post-open server rug pulls from remote MCP endpoints. Pair pre-trust scanning with Rule-of-Two sandboxing (`p3-meta-agents-rule-of-two`) and explicit hook allowlists.
