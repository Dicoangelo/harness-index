# harness-index

[![CI](https://img.shields.io/github/actions/workflow/status/Dicoangelo/harness-index/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI&labelColor=0d1117)](https://github.com/Dicoangelo/harness-index/actions/workflows/ci.yml)
[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25546562-a855f7?style=for-the-badge&logo=zenodo&logoColor=white&labelColor=0d1117)](https://doi.org/10.5281/zenodo.25546562)
[![Live Index](https://img.shields.io/badge/Live-index.metaventionsai.com-00d9ff?style=for-the-badge&labelColor=0d1117)](https://index.metaventionsai.com/)
[![Convergence Horizon](https://img.shields.io/badge/Convergence_Horizon-13_Dispatches-00d9ff?style=for-the-badge&logo=rss&logoColor=white&labelColor=0d1117)](https://horizon.metaventionsai.com/)
[![Metaventions AI](https://img.shields.io/badge/Metaventions_AI-metaventionsai.com-a855f7?style=for-the-badge&logo=safari&logoColor=white&labelColor=0d1117)](https://www.metaventionsai.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-00d9ff?style=for-the-badge&labelColor=0d1117)](LICENSE)

**The open, zero-dependency, Ed25519-signed index and typed lite-graph for Model-7 frontier agent harness engineering, memory compaction, post-linguistic oversight, formal verification, spectral stability, and runtime provenance.**

Built strictly on Node.js 22+ built-ins (`node:sqlite`, `node:crypto`, `node:http`, `node:test`, `node:fs`). Zero runtime packages. Zero dev packages.

| Metric | Verified Value (`v0.4.0`) |
| --- | --- |
| Primary-source techniques | **81** across **6** pillars and **18** categories |
| Typed lite-graph edges | **436** (`327` `synergizes_with`, `47` `evolved_from`, `36` `requires`, `26` `conflicts_with`; formal DAG acyclicity enforced) |
| Composed harness recipes | **10** end-to-end stacks (**10/10** `check_stack` clean; `3` with executable `proof_cmd`) |
| Symptom failure playbooks | **11** Model-7 diagnostic guides |
| Frontier open problems | **12** active bottlenecks (`2` per pillar) |
| Lab and collective dossiers | **10** frontier labs, academic groups, independent researchers, and Metaventions AI |
| Live-verified citations | **97 / 97** (`63 / 63` arXiv API batch + `34 / 34` HTTP HEAD/GET) |
| Evidence tiers | `T1`: **43**, `T2`: **28**, `T3`: **10** |
| Model-7 verdicts | `necessary-at-frontier`: **38**, `scales-up`: **27**, `regime-dependent`: **11**, `open-research`: **3**, `fails-at-model-7`: **2** |
| Executable proof hooks | **12** technique `proof_cmd` hooks + **3** recipe `proof_cmd` hooks |
| MCP surface | **17** read-only tools + **4** `harness://` resources + **3** workflow prompts |
| Runtime npm dependencies | **0** (`dependencies: {}`, `devDependencies: {}`) |

## The Third Open Pillar

Open frontier engineering indexes now span the full stack:

1. **Inference Optimization** (`inference-optimization`): kernels, KV cache, speculative decoding, serving latency.
2. **Pre-Training** (`pretrain-index`): scaling laws, architectures, data curricula, optimizer dynamics.
3. **Harness Engineering** (`harness-index`): context compaction, livelock prevention, post-linguistic oversight, sandboxing, multi-agent governance, spectral evaluation, and cryptographic provenance.

### Beyond Static Indexes

Static Markdown catalogs stop at reading and search. `harness-index` adds four engineering primitives built for automated agent consumption:

1. **Ed25519 + RFC 8785 JCS + RFC 6962 Per-Entry Merkle Proofs (`verify.mjs` + `/api/v1/merkle-proof/{kind}/{id}`)**: Every build canonicalizes `signed_payload` with RFC 8785 JCS, computes a domain-separated RFC 6962 SHA-256 Merkle root (`0x00` leaf / `0x01` interior node) across every Markdown spec, hashes all generated artifacts (`index.jsonl`, `graph.json`, `sources.json`, `openapi.json`), and signs the payload with RFC 8032 Ed25519 (`ML-DSA-65` reserved field for post-quantum migration). Both Node CLI (`verify.mjs --merkle-proof`) and in-browser WebCrypto verify both full manifests and O(log N) single-entry Merkle inclusion proofs. The seal explicitly marks `scope_and_non_leakage.proves_byte_commitment_only: true` (it proves byte integrity, never empirical truth or third-party uptime).
2. **Conflict-Free Stack Recommender & Transitive Auto-Repair (`/api/v1/recommend-stack`, `check_stack`)**: Deterministic greedy set-cover solver computes minimal, conflict-free, prerequisite-closed harness stacks for target failure symptoms, pillars, horizon regimes, or optimization axes, while `check_stack` computes transitive `requires` closure, conflict-aware `auto_repaired_stack`, and top conflict-free synergies.
3. **Formal Lite-Graph DAG & Contradiction Validation (`npm run check`)**: Enforces 3-color DFS acyclicity over `requires` and `evolved_from`, bans contradictory `conflicts_with` vs `requires`/`synergizes_with` pairs, validates recipe cleanliness, blocks YAML tab indentation and prototype-pollution keys, and scans repository hygiene.
4. **Executable `proof_cmd` Hooks**: Live verification commands attached directly to shipping harness implementations:
   - `p1-pindrop-cryptographic-context-capsules`: [`PinDrop v1.0.0`](https://github.com/Dicoangelo/pindrop/releases/tag/v1.0.0) (`10.5281/zenodo.25546565`) <8 KB Ed25519 + Merkle context capsules & PreCompact repo firewall
   - `p3-seamforge-formal-physical-compiler`: [`SeamForge v0.3.0`](https://github.com/Dicoangelo/seamforge/releases/tag/v0.3.0) Lean 4.12 + Z3 + SymPy + CalculiX + Stim compiler & universal audit CLI
   - `p6-pinforge-cross-silo-sealed-rd`: [`PinForge v1.6.0`](https://github.com/Dicoangelo/pinforge/releases/tag/v1.6.0) (`10.5281/zenodo.25546559`) hook-safe qLDPC schedule registry & 12/12 Ed25519 Merkle receipts
   - `p1-meta-vengine-mlock-lease`, `p3-ietf-rfc8032-ed25519`, `p3-ietf-rfc8785-jcs`: [`mlock-lease v0.3.0`](https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.0) offline bundle verifier
   - `p5-darwin-immune-v050`: [`BoundaryCore v0.5.0`](https://github.com/Dicoangelo/darwin-immune-compiler/releases/tag/v0.5.0) Cross-Family Spectral Contagion Radar JSON report check
   - `p5-frontier-alpha-v200`: [`Frontier Alpha v2.0.0`](https://github.com/Dicoangelo/frontier-alpha/releases/tag/v2.0.0) release verification hook
   - `p3-hq-zero-upload-auditor`: [`hq.metaventionsai.com/audit`](https://hq.metaventionsai.com/audit) CSP zero-upload header verification
   - `p6-horizon-issues-003-009`: [`horizon.metaventionsai.com`](https://horizon.metaventionsai.com/) live sitemap issue check
   - `p3-ai-hulud-pre-trust-hook-firewall`: [`mlock-lease v0.3.1`](https://github.com/Dicoangelo/meta-vengine/releases/tag/mlock-lease-v0.3.1) `mlock scan-repo` pre-trust receipt verifier + AIR Research Lab Dec 10, 2026 disclosure
   - `p6-researchgravity-harness`: [`Dicoangelo/ResearchGravity`](https://github.com/Dicoangelo/ResearchGravity) repository provenance check

## Live Agent Interfaces

| Surface | URL | Purpose |
| --- | --- | --- |
| Black Amethyst Workbench | `https://index.metaventionsai.com/` | Interactive 7-tab UI with dark/Quartz Light toggle, radial SVG topology, stack recommender, 1-click auto-repair, and WebCrypto Merkle/Ed25519 verification |
| Remote Streamable HTTP MCP | `https://index.metaventionsai.com/mcp` | `POST /mcp` JSON-RPC 2.0 (`17` read-only tools with strict schema validation, `4` `harness://` resources, `3` workflow prompts; 128 KiB / 25-batch DoS bounds) |
| Scalar OpenAPI 3.1 Docs | `https://index.metaventionsai.com/docs/` | Interactive REST API reference (100% route parity) |
| Agent Playbook | `https://index.metaventionsai.com/AGENTS.md` | Machine-oriented operating instructions for coding and research agents |
| `llms.txt` | `https://index.metaventionsai.com/llms.txt` | Concise discovery manifest |
| Health & Seal Telemetry | `https://index.metaventionsai.com/api/v1/health` | Live version, store mode, Ed25519 seal status, and counts |
| Corpus & Graph Stats | `https://index.metaventionsai.com/api/v1/stats` | Pillar/tier/verdict/symptom distributions, proof coverage, DAG status, top hubs |
| Stack Recommender | `https://index.metaventionsai.com/api/v1/recommend-stack` | Conflict-free, prerequisite-closed stack synthesis |
| Per-Entry Merkle Proof | `https://index.metaventionsai.com/api/v1/merkle-proof/{kind}/{id}` | O(log N) RFC 6962 inclusion proof verified against manifest root |
| Signed Manifest | `https://index.metaventionsai.com/api/v1/manifest.json` | Ed25519 + JCS + RFC 6962 Merkle root seal (with ETag/304) |
| Full Corpus JSONL | `https://index.metaventionsai.com/api/v1/index.jsonl` | Streaming record feed |
| Typed Lite-Graph | `https://index.metaventionsai.com/api/v1/graph.json` | `81` technique nodes, `436` typed edges |
| Verified Sources | `https://index.metaventionsai.com/api/v1/sources.json` | `97` canonical `https://` citations (`63` arXiv, `34` web) |
| OpenAPI 3.1 Spec | `https://index.metaventionsai.com/api/v1/openapi.json` | Full REST + MCP contract |

### Connect via MCP

```json
{
  "mcpServers": {
    "harness-index": {
      "url": "https://index.metaventionsai.com/mcp"
    }
  }
}
```

Or run locally over stdio with zero dependencies:

```bash
npm run mcp
```

## Six Pillars and 18 Categories

| Pillar | Label | Categories (`techniques`) | Total |
| --- | --- | --- | ---: |
| `P1` | Compaction & Memory | `context-compaction` (`5`), `virtual-memory-paging` (`5`), `livelock-defenses` (`2`) | **12** |
| `P2` | Oversight & Safety | `post-linguistic-oversight` (`6`), `sandbagging-sabotage` (`3`), `control-auditing-games` (`3`) | **12** |
| `P3` | Verification & Provenance | `formal-verification` (`6`), `execution-sandboxes` (`7`), `cryptographic-provenance` (`6`) | **19** |
| `P4` | Multi-Agent Governance | `intent-lineage` (`2`), `self-governance-debate` (`3`), `collusion-defenses` (`5`) | **10** |
| `P5` | Spectral Geometry & Eval | `spectral-collapse` (`5`), `anti-circular-eval` (`7`), `calibration-oracles` (`2`) | **14** |
| `P6` | Harness Infrastructure | `managed-agent-runtimes` (`5`), `self-evolving-skills` (`7`), `deterministic-offload` (`2`) | **14** |

## Quickstart & CLI

Requires Node.js `>=22.0.0`. No `npm install` needed.

```bash
git clone https://github.com/Dicoangelo/harness-index.git
cd harness-index

npm run check          # Validate taxonomy, YAML frontmatter, DAG invariants, hygiene, URLs + locators
npm run build          # Build dist/ (SQLite FTS5, bundle.json, API v1, signed manifest, web/)
npm test               # Run zero-dependency node:test suite across YAML, crypto, DAG, stores, REST, MCP & CLI
npm run verify         # Verify Ed25519 signature, JCS hash, Merkle root, artifacts, and corpus files
npm run verify:sources # Re-check all 97 citations live via arXiv API batch + concurrent HTTP HEAD/GET
npm run serve          # Serve locally at http://127.0.0.1:4321
npm run mcp            # Start MCP server over stdio
```

### Direct CLI Queries

```bash
node src/cli.mjs search livelock --sort relevance --format table
node src/cli.mjs search --pillar P5 --proof
node src/cli.mjs get p1-pindrop-cryptographic-context-capsules
node src/cli.mjs recommend --symptoms silent-livelock,post-compaction-amnesia --format table
node src/cli.mjs diagnose silent-livelock
node src/cli.mjs check-stack p1-pindrop-cryptographic-context-capsules --format table
node src/cli.mjs lineage p3-seamforge-formal-physical-compiler
node src/cli.mjs recipes --format table
node src/cli.mjs diff-recipes metaventions-boundarycore-mlock-stack frontier-alpha-quant-harness
node src/cli.mjs playbooks --format table
node src/cli.mjs open-problems --pillar P3 --format table
node src/cli.mjs labs metaventions-ai
node src/cli.mjs stats --format table
node src/cli.mjs merkle-proof technique p1-pindrop-cryptographic-context-capsules
node src/cli.mjs verify-seal
```

### Offline Seal & Merkle Inclusion Verification

```bash
node verify.mjs dist/api/v1/manifest.json
node verify.mjs dist/api/v1/manifest.json --artifacts-only
node verify.mjs dist/api/v1/manifest.json --expected-pubkey <hex-or-spki-b64>
node verify.mjs dist/api/v1/manifest.json --merkle-proof technique:p1-pindrop-cryptographic-context-capsules
```

Clean manifests exit `0` (`VERIFIED INDEX SEAL`). A 1-byte edit to any corpus file, artifact, or `signed_payload` field exits `1`.

By default, `npm run build` generates an ephemeral Ed25519 keypair in memory and discards the private key after signing so no private keys are committed to git. For reproducible release signing, set `HARNESS_INDEX_ED25519_PRIVATE_KEY` (PKCS8 PEM or base64 32-byte seed) or `HARNESS_INDEX_ED25519_KEY_FILE`.

## Dual Store Parity & Corpus Layout

- `dist/harness-index.sqlite`: Node built-in `node:sqlite` FTS5 store (with cached graph adjacency and alias indexing) for local CLI, stdio MCP, and local HTTP server.
- `dist/bundle.json`: In-memory store powering the Vercel serverless deployment (`api/index.mjs`) with verified byte-identical parity across search, relevance/tier sorting, pagination, stack checking, stack recommendation, lineage BFS, symptom diagnosis, recipe diffs, corpus stats, Merkle proofs, and seal verification.

Repository layout:

- `techniques/<category>/<id>.md` ([templates/technique.md](templates/technique.md))
- `recipes/<id>.md` ([templates/recipe.md](templates/recipe.md))
- `playbooks/<id>.md` ([templates/playbook.md](templates/playbook.md))
- `open-problems/<id>.md` ([templates/open-problem.md](templates/open-problem.md))
- `labs/<id>.md` ([templates/lab.md](templates/lab.md))
- `taxonomy.yaml`: Locked enums for pillars, categories, evidence tiers, verdicts, horizon regimes, axes, symptoms, and edge relations
- `SOURCES.md`: Generated citation index across all `97` verified sources
- `.github/workflows/ci.yml` & `.github/workflows/verify-sources.yml`: Continuous Node 22/24 verification & weekly citation link-rot check

## License & Attribution

- **Code, tooling, schemas, and verifier (`src/`, `api/`, `web/`, `verify.mjs`, `tests/`):** MIT License.
- **Structured index corpus and Markdown specifications (`techniques/`, `recipes/`, `playbooks/`, `open-problems/`, `labs/`, `SOURCES.md`, `dist/api/v1/`):** CC0 1.0 Universal (Public Domain Dedication). Primary papers, standards, and blog posts remain the work of their respective authors and are cited by canonical `https://` URL and exact locator.

Maintained by [Dico Angelo](https://github.com/Dicoangelo) / [Metaventions AI](https://www.metaventionsai.com/) | [The Convergence Horizon](https://horizon.metaventionsai.com/) ([Issue #013: SeamForge v0.3](https://horizon.metaventionsai.com/horizon/2026-12-25-seamforge-v03-closing-formal-physical-seam) | [Issue #011: PinForge](https://horizon.metaventionsai.com/horizon/2026-12-22-cross-silo-compiler-qldpc-cavity-osd-dc-kv-cache)) | [SeamForge](https://github.com/Dicoangelo/seamforge) | [PinForge](https://github.com/Dicoangelo/pinforge) | [PinDrop](https://github.com/Dicoangelo/pindrop) | [HQ](https://hq.metaventionsai.com/) | [Auditor](https://hq.metaventionsai.com/audit) | [Frontier Alpha](https://frontier-alpha.metaventionsai.com/boundary).
