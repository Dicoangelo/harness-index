# harness-index

[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.25546563-a855f7?style=for-the-badge&logo=zenodo&logoColor=white&labelColor=0d1117)](https://doi.org/10.5281/zenodo.25546563)
[![Live Index](https://img.shields.io/badge/Live-index.metaventionsai.com-00d9ff?style=for-the-badge&labelColor=0d1117)](https://index.metaventionsai.com/)
[![Convergence Horizon](https://img.shields.io/badge/Convergence_Horizon-13_Dispatches-00d9ff?style=for-the-badge&logo=rss&logoColor=white&labelColor=0d1117)](https://horizon.metaventionsai.com/)
[![Metaventions AI](https://img.shields.io/badge/Metaventions_AI-metaventionsai.com-a855f7?style=for-the-badge&logo=safari&logoColor=white&labelColor=0d1117)](https://www.metaventionsai.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-00d9ff?style=for-the-badge&labelColor=0d1117)](LICENSE)

**The open, zero-dependency, Ed25519-signed index and typed lite-graph for Model-7 frontier agent harness engineering, memory compaction, post-linguistic oversight, formal verification, spectral stability, and runtime provenance.**

Built strictly on Node.js 22+ built-ins (`node:sqlite`, `node:crypto`, `node:http`, `node:test`, `node:fs`). Zero runtime packages. Zero dev packages.

| Metric | Verified Value (`v0.3.0`) |
| --- | --- |
| Primary-source techniques | **78** across **6** pillars and **18** categories |
| Typed lite-graph edges | **414** (`314` `synergizes_with`, `44` `evolved_from`, `30` `requires`, `26` `conflicts_with`) |
| Composed harness recipes | **10** end-to-end stacks (**10/10** `check_stack` clean; `3` with executable `proof_cmd`) |
| Symptom failure playbooks | **11** Model-7 diagnostic guides |
| Frontier open problems | **12** active bottlenecks (`2` per pillar) |
| Lab and collective dossiers | **10** frontier labs, academic groups, independent researchers, and Metaventions AI |
| Live-verified citations | **89 / 89** (`63 / 63` arXiv API batch + `26 / 26` HTTP HEAD/GET) |
| Evidence tiers | `T1`: **41**, `T2`: **27**, `T3`: **10** |
| Model-7 verdicts | `necessary-at-frontier`: **36**, `scales-up`: **26**, `regime-dependent`: **11**, `open-research`: **3**, `fails-at-model-7`: **2** |
| Executable proof hooks | **9** technique `proof_cmd` hooks + **3** recipe `proof_cmd` hooks |
| Runtime npm dependencies | **0** (`dependencies: {}`, `devDependencies: {}`) |

## The Third Open Pillar

Open frontier engineering indexes now span the full stack:

1. **Inference Optimization** (`inference-optimization`): kernels, KV cache, speculative decoding, serving latency.
2. **Pre-Training** (`pretrain-index`): scaling laws, architectures, data curricula, optimizer dynamics.
3. **Harness Engineering** (`harness-index`): context compaction, livelock prevention, post-linguistic oversight, sandboxing, multi-agent governance, spectral evaluation, and cryptographic provenance.

### Beyond Static Indexes

Static Markdown catalogs stop at reading and search. `harness-index` adds two engineering primitives built for automated agent consumption:

1. **Ed25519 + RFC 8785 JCS + RFC 6962 Merkle Signed Zero-Trust Manifest (`verify.mjs`)**: Every build canonicalizes `signed_payload` with RFC 8785 JCS, computes a domain-separated RFC 6962 SHA-256 Merkle root (`0x00` leaf / `0x01` interior node) across every Markdown spec, hashes all generated artifacts (`index.jsonl`, `graph.json`, `sources.json`, `openapi.json`), and signs the payload with RFC 8032 Ed25519 (`ML-DSA-65` reserved field for post-quantum migration). Both Node CLI (`verify.mjs`) and in-browser WebCrypto verify the exact same seal. The seal explicitly marks `scope_and_non_leakage.proves_byte_commitment_only: true` (it proves byte integrity, never empirical truth or third-party uptime).
2. **Executable `proof_cmd` Hooks**: Live verification commands attached directly to shipping harness implementations:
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
| Black Amethyst Workbench | `https://index.metaventionsai.com/` | Interactive 7-tab browser UI with dark/Quartz Light toggle, radial SVG lite-graph topology, and WebCrypto seal check |
| Remote Streamable HTTP MCP | `https://index.metaventionsai.com/mcp` | `POST /mcp` JSON-RPC 2.0 (`14` read-only tools with strict schema validation, `3` `harness://` resources) |
| Scalar OpenAPI 3.1 Docs | `https://index.metaventionsai.com/docs/` | Interactive REST API reference |
| Agent Playbook | `https://index.metaventionsai.com/AGENTS.md` | Machine-oriented operating instructions for coding and research agents |
| `llms.txt` | `https://index.metaventionsai.com/llms.txt` | Concise discovery manifest |
| XML Sitemap | `https://index.metaventionsai.com/sitemap.xml` | Canonical crawler sitemap (`index.metaventionsai.com`) |
| Robots Policy | `https://index.metaventionsai.com/robots.txt` | Crawler rules with automatic `*.vercel.app` noindex protection |
| Signed Manifest | `https://index.metaventionsai.com/api/v1/manifest.json` | Ed25519 + JCS + RFC 6962 Merkle root seal |
| Full Corpus JSONL | `https://index.metaventionsai.com/api/v1/index.jsonl` | Streaming record feed |
| Typed Lite-Graph | `https://index.metaventionsai.com/api/v1/graph.json` | `78` technique nodes, `414` typed edges |
| Verified Sources | `https://index.metaventionsai.com/api/v1/sources.json` | `89` canonical `https://` citations (`63` arXiv, `26` web) |
| OpenAPI 3.1 Spec | `https://index.metaventionsai.com/api/v1/openapi.json` | Full REST contract |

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
| `P1` | Compaction & Memory | `context-compaction` (`4`), `virtual-memory-paging` (`5`), `livelock-defenses` (`2`) | **11** |
| `P2` | Oversight & Safety | `post-linguistic-oversight` (`6`), `sandbagging-sabotage` (`3`), `control-auditing-games` (`3`) | **12** |
| `P3` | Verification & Provenance | `formal-verification` (`5`), `execution-sandboxes` (`7`), `cryptographic-provenance` (`6`) | **18** |
| `P4` | Multi-Agent Governance | `intent-lineage` (`2`), `self-governance-debate` (`3`), `collusion-defenses` (`5`) | **10** |
| `P5` | Spectral Geometry & Eval | `spectral-collapse` (`5`), `anti-circular-eval` (`7`), `calibration-oracles` (`2`) | **14** |
| `P6` | Harness Infrastructure | `managed-agent-runtimes` (`5`), `self-evolving-skills` (`6`), `deterministic-offload` (`2`) | **13** |

## Quickstart & CLI

Requires Node.js `>=22.0.0`. No `npm install` needed.

```bash
git clone https://github.com/Dicoangelo/harness-index.git
cd harness-index

npm run check          # Validate taxonomy, YAML frontmatter, graph invariants, hygiene, URLs + locators
npm run build          # Build dist/ (SQLite FTS5, bundle.json, API v1, signed manifest, web/)
npm test               # Run node:test suite (schema, tamper rejection, store parity, REST, MCP, CLI)
npm run verify         # Verify Ed25519 signature, JCS hash, Merkle root, artifacts, and corpus files
npm run verify:sources # Re-check all 89 citations live via arXiv API batch + HTTP HEAD/GET
npm run serve          # Serve locally at http://127.0.0.1:4321
npm run mcp            # Start MCP server over stdio
```

### Direct CLI Queries

```bash
node src/cli.mjs search livelock
node src/cli.mjs search --pillar P5 --proof
node src/cli.mjs diagnose silent-livelock
node src/cli.mjs check-stack p5-darwin-immune-v050
node src/cli.mjs lineage p5-darwin-immune-v050
node src/cli.mjs diff-recipes metaventions-boundarycore-mlock-stack frontier-alpha-quant-harness
node src/cli.mjs labs metaventions-ai
node src/cli.mjs verify-seal
```

### Offline Seal Verification

```bash
node verify.mjs dist/api/v1/manifest.json
node verify.mjs dist/api/v1/manifest.json --artifacts-only
node verify.mjs dist/api/v1/manifest.json --expected-pubkey <hex-or-spki-b64>
```

Clean manifests exit `0` (`VERIFIED INDEX SEAL`). A 1-byte edit to any corpus file, artifact, or `signed_payload` field exits `1`.

By default, `npm run build` generates an ephemeral Ed25519 keypair in memory and discards the private key after signing so no private keys are committed to git. For reproducible release signing, set `HARNESS_INDEX_ED25519_PRIVATE_KEY` (PKCS8 PEM or base64 32-byte seed) or `HARNESS_INDEX_ED25519_KEY_FILE`.

## Dual Store Parity & Corpus Layout

- `dist/harness-index.sqlite`: Node built-in `node:sqlite` FTS5 store for local CLI, stdio MCP, and local HTTP server.
- `dist/bundle.json`: In-memory store powering the Vercel serverless deployment (`api/index.mjs`) with verified output parity across search, stack checking, lineage BFS, symptom diagnosis, recipe diffs, and seal verification.

Repository layout:

- `techniques/<category>/<id>.md` ([templates/technique.md](templates/technique.md))
- `recipes/<id>.md` ([templates/recipe.md](templates/recipe.md))
- `playbooks/<id>.md` ([templates/playbook.md](templates/playbook.md))
- `open-problems/<id>.md` ([templates/open-problem.md](templates/open-problem.md))
- `labs/<id>.md` ([templates/lab.md](templates/lab.md))
- `taxonomy.yaml`: Locked enums for pillars, categories, evidence tiers, verdicts, horizon regimes, axes, symptoms, and edge relations
- `SOURCES.md`: Generated citation index across all `89` verified sources

## License & Attribution

- **Code, tooling, schemas, and verifier (`src/`, `api/`, `web/`, `verify.mjs`, `tests/`):** MIT License.
- **Structured index corpus and Markdown specifications (`techniques/`, `recipes/`, `playbooks/`, `open-problems/`, `labs/`, `SOURCES.md`, `dist/api/v1/`):** CC0 1.0 Universal (Public Domain Dedication). Primary papers, standards, and blog posts remain the work of their respective authors and are cited by canonical `https://` URL and exact locator.

Maintained by [Dico Angelo](https://github.com/Dicoangelo) / [Metaventions AI](https://www.metaventionsai.com/) | [The Convergence Horizon](https://horizon.metaventionsai.com/) ([Issue #013: SeamForge v0.3](https://horizon.metaventionsai.com/horizon/2026-12-25-seamforge-v03-closing-formal-physical-seam) | [Issue #011: PinForge](https://horizon.metaventionsai.com/horizon/2026-12-22-cross-silo-compiler-qldpc-cavity-osd-dc-kv-cache)) | [SeamForge](https://github.com/Dicoangelo/seamforge) | [PinForge](https://github.com/Dicoangelo/pinforge) | [HQ](https://hq.metaventionsai.com/) | [Auditor](https://hq.metaventionsai.com/audit) | [Frontier Alpha](https://frontier-alpha.metaventionsai.com/boundary).
