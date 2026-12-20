---
id: p1-self-induced-livelock
title: "Self-Induced Livelock in LLM Agent Harnesses"
pillar: P1
category: livelock-defenses
era: "2026-12"
evidence_tier: T1
verdict: necessary-at-frontier
horizon_regimes:
  - multi-turn-session
  - multi-day-autonomous
  - multi-agent-swarm
optimizes:
  - loop-safety
  - invariant-retention
  - token-efficiency
symptoms:
  - silent-livelock
  - post-compaction-amnesia
summary: "Formalizes self-induced compaction livelock where lossy transcript summaries evict files an agent still needs, triggering re-read cycles, and evaluates a novelty-based monitor that halts scripted loops while preserving control runs."
observations:
  - claim: "Pre-registered predictions from harness code and calibrated request sizes matched observed completion versus livelock outcomes."
    metric: "60/62 pre-registered outcomes matched; 4/6 released harnesses looped to timer expiry"
    source_url: "https://arxiv.org/abs/2612.29384"
    locator: "Abstract (arXiv:2612.29384v1)"
  - claim: "Unbounded compaction loops consume extreme token budgets without making forward task progress."
    metric: "132M input tokens in one Hermes run; GPT-5-mini looped 11/40 runs below threshold vs 0/40 above"
    source_url: "https://arxiv.org/abs/2612.29384"
    locator: "Abstract (arXiv:2612.29384v1)"
  - claim: "Tracking new text from unseen tool calls or novel tool-argument write pairs halts scripted compaction cycles while cutting wasted tokens."
    metric: "48/48 loops stopped, 48/48 controls finished, 86.8%-99.8% fewer forwarded tokens; 2,452/6,011 issues loop-related"
    source_url: "https://arxiv.org/abs/2612.29384"
    locator: "Abstract (arXiv:2612.29384v1)"
edges:
  requires: []
  synergizes_with:
    - p1-meta-vengine-mlock-lease
    - p1-proxiima-fapg-memory
    - p1-recursive-language-models
    - p6-swelsp-symbol-indexed
    - p6-perdura-runtime-keeps-state
  conflicts_with: []
  evolved_from:
    - p1-memgpt-virtual-context
labs:
  - independent-researchers
tags:
  - livelock
  - compaction
  - cycle-detector
  - token-burn
  - working-set
---

## Mechanism

When rolling summarization converts completed steps into prose, summary overhead shrinks the free window available for the next tool output. If required working-set files exceed the post-compaction headroom, reading file B forces compaction that evicts file A; re-reading file A evicts file B. Because even a deterministic script that only reads missing files enters this cycle, model intelligence cannot prevent it. The monitor gates execution on state novelty: new text returned by unseen tool calls or writes using unseen tool-argument pairs. Absent progress, execution aborts before burning additional turns.

## Model-7 Operational Implications

At Model-7 horizon lengths, compaction thresholds must account for the exact working-set footprint plus summary growth margin rather than a fixed percentage of the nominal context window. Harnesses need deterministic cycle monitors and pinned working-set leases outside the summary buffer, paired with structured navigation such as LSP symbol lookups so agents stop re-reading whole files into finite headroom.

## Failure Modes & Gotchas

Loop-limit patches alone do not eliminate the underlying structural mismatch: the paper notes users still reported the targeted loop class after 46 changes with three weeks of follow-up. Novelty monitors can under-detect semantic thrashing where an agent re-reads slightly varying line ranges or reformulates identical write arguments across aliases. Over-aggressive thresholds can also interrupt legitimate multi-pass refactors unless paired with explicit working-set pinning.
