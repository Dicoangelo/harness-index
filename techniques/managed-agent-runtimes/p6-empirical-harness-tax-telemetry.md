---
id: p6-empirical-harness-tax-telemetry
title: "Empirical Harness Tax Telemetry: 240,000+ Call Cross-Harness Runtime Audit"
pillar: P6
category: managed-agent-runtimes
era: "2026-12"
evidence_tier: T2
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - token-efficiency
  - loop-safety
  - audit-verifiability
symptoms:
  - silent-livelock
  - post-compaction-amnesia
summary: "Cross-harness empirical auditing of agent runtime tax, streaming deduplication, slice-aware re-read amnesia, and paired pre/post compaction shock across 240,008 real production tool calls, exposing a 3.27x Turn-1 context tax, 1.82x true error gap, 2.92x scale HALT_3 ratio, 8.8x-10.4x post-compaction re-read jump, and 98.36% vs 93.78% prompt-cache tradeoff."
observations:
  - claim: "Time-matched Nov-Dec live transcript audit across 240,008 total core calls (2,134 Claude Full + 198,411 Claude Scale + 39,463 Antigravity All-Time) isolates a 3.27x Turn-1 cold-start context tax and 1.82x true tool error rate gap."
    metric: "Turn-1 median 92,025 vs 28,132 tokens (p=6.09e-15, Cliff's delta +0.988); Nov-Dec true error 7.59% vs 4.17% (p=1.18e-13)"
    source_url: "https://horizon.metaventionsai.com/horizon/2026-12-21-harness-tax-240k-calls-ai-hulud-firewall"
    locator: "Convergence Horizon Issue #010 (Sections 1 & 4)"
  - claim: "Scale audit (N=3,655 Claude sessions, 198,411 core calls vs N=538 Antigravity transcripts, 39,463 core calls) reveals 2.92x more slice-aware SIGTHRASH v2 HALT_3 halts and 12.36x higher Edit/Write failures driven by a June-July 2026 23.6% episode."
    metric: "HALT_3 2.80 vs 0.96/100 calls (p=6.44e-102; 22.24% vs 10.22% sessions); Edit/Write 10.32% vs 0.83% (p=2.13e-100)"
    source_url: "https://horizon.metaventionsai.com/horizon/2026-12-21-harness-tax-240k-calls-ai-hulud-firewall"
    locator: "Convergence Horizon Issue #010 (Sections 4-6)"
  - claim: "Paired within-session compaction shock (N=75 Antigravity CHECKPOINT sessions) exposes an 8.8x overall (10.4x Nov-Dec main) slice-aware re-read jump alongside a +32% error spike, while Claude Code wins steady-state prompt cache hits."
    metric: "Re-read 0.46 -> 4.05/100 (p=2.83e-65; Nov-Dec 0.40 -> 4.15); Err 3.54% -> 4.68% (p=5.18e-05); Cache hit 98.36% vs 93.78% (p=6.22e-09)"
    source_url: "https://horizon.metaventionsai.com/horizon/2026-12-21-harness-tax-240k-calls-ai-hulud-firewall"
    locator: "Convergence Horizon Issue #010 (Counter-Findings & Section 6C)"
  - claim: "Controlling for model inside Antigravity (3 claude-opus-5-5-high sessions, 123 core calls) drops Turn-1 context from 92,025 to 28,201 tokens with 0.00% schema errors, separating harness overhead from model batching style."
    metric: "Turn-1 92,025 -> 28,201 tokens; 0.00% schema errors; parallelism 1.07 vs 1.51 tools/turn"
    source_url: "https://horizon.metaventionsai.com/horizon/2026-12-21-harness-tax-240k-calls-ai-hulud-firewall"
    locator: "Convergence Horizon Issue #010 (Harness vs Model Separation)"
edges:
  requires:
    - p1-meta-vengine-mlock-lease
  synergizes_with:
    - p1-self-induced-livelock
    - p1-prefix-cache-thrashing
    - p1-hinge-compaction-boundaries
    - p1-keel-slm-harness
    - p3-hq-zero-upload-auditor
    - p3-agents-tamper-own-traces
    - p3-ai-hulud-pre-trust-hook-firewall
    - p5-darwin-immune-v050
    - p6-perdura-runtime-keeps-state
  conflicts_with: []
  evolved_from:
    - p6-horizon-issues-003-009
    - p4-mast-failure-taxonomy
labs:
  - metaventions-ai
tags:
  - t072
  - empirical-harness-tax-telemetry
  - harness-tax
  - telemetry
  - sigthrash-v2
  - compaction-shock
  - prompt-cache
  - horizon-010
---

## Problem

Vendor benchmarks compare raw foundation models while ignoring the runtime harness executing tool calls, formatting prompts, compacting history, and reporting errors. Naive log aggregation also corrupts cross-harness audits through three silent schema artifacts: duplicate streaming chunks inflating token and loop counts, string-typed line-range arguments producing false-positive re-read alerts, and text-only non-zero shell exit codes hiding real execution failures.

## Mechanism

Empirical harness tax telemetry applies four normalization invariants before comparing runtimes across individual matched pairs, time-matched cohorts, and full historical logs:

1. **Streaming Deduplication:** Deduplicate API turns by `message.id` and tool invocations by `tool_use.id` (eliminating up to 7x chunk repetition observed in `541/769` sampled Claude Code messages).
2. **Slice-Aware File Intervals:** Coerce line-range parameters (`StartLine`/`EndLine`, including string-typed JSON values affecting `33.6%` of Antigravity reads) into canonical integer intervals before running `SIGTHRASH v2` duplicate-read detectors, eliminating false chunked-read `HALT_3` alerts (`2.04 -> 1.27`/100).
3. **Symmetric True-Error Capture:** Extract both schema-level errors and text-level shell exit codes (`command exited with code N`) identically across harnesses, raising Antigravity Nov-Dec capture `2.57% -> 4.17%` and Claude Nov-Dec `7.03% -> 7.59%`.
4. **Paired Compaction Shock & Depth Curves:** Measure pre- vs post-`CHECKPOINT` deltas within the same session and stratify by call depth (`1-20`, `21-50`, `51-100`, `101+`) plus tool class (`EDIT_WRITE`, `READ_SEARCH`, `SHELL_EXEC`, `MCP_API`, `BROWSER_GUI`) to eliminate tool-mix confounding.

## Key Empirical Findings & Honest Counter-Findings

Across `240,008` core work calls (`6/6` call-matched Nov-Dec pairs, `N=27` full Claude, `N=3,655` scale Claude, `N=168` Nov-Dec main Antigravity, `N=538` all-time Antigravity):

- **Harness Tax:** Claude Code pays a `3.27x` Turn-1 context tax (`92,025` vs `28,132` tokens), executes `0.94` vs `1.71` median core tools/turn, burns `1.55x` more pooled prompt tokens/call (`228,073` vs `147,233`), compacts `2.0x` more often (`0.52` vs `0.26`/100 calls), and degrades `+180%` on error rate by call `101+` (`2.00% -> 5.61%`).
- **Counter-Finding 1 (Prefix Cache):** Claude Code wins steady-state prompt cache hit ratio decisively (`98.36%` vs `93.78%`, `p=6.22e-09`, winning `6/6` pairs) and posts slightly lower Nov-Dec shell non-zero exits (`6.11%` vs `7.10%`).
- **Counter-Finding 2 (Compaction Shock):** Both harnesses suffer post-compaction amnesia without pinned virtual memory. Across `75` paired Antigravity `CHECKPOINT` sessions, slice-aware unedited re-reads surge `8.8x` (`0.46 -> 4.05`/100, `10.4x` in Nov-Dec main `0.40 -> 4.15`) and errors jump `+32%` (`3.54% -> 4.68%`).

## Tradeoffs & Failure Boundaries

Results originate from a single power-user multi-repo production corpus rather than an external randomized multi-organization benchmark; tool-mix differences and June-July 2026 transient client bugs affect longitudinal averages (hence separate reporting of coding-only cohorts and per-tool-class rates). Re-run telemetry normalization whenever any harness updates its JSONL schema or compaction trigger threshold.
