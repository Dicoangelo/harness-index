# harness-index

Zero-dependency **Model-7 agent harness, safety, verification, and cryptographic provenance index** built strictly on Node.js 22+ built-ins (`node:sqlite`, `node:crypto`, `node:http`, `node:test`, `node:fs`).

- **Runtime dependencies:** `0` (`dependencies: {}`)
- **Taxonomy:** 6 Pillars, 18 Categories, 5 Evidence Tiers (`T1` to `T5`), 4 Horizon Regimes, 5 Optimization Axes, 12 Model-7 Failure Symptoms, 4 Typed Lite-Graph Edge Relations
- **Dual Store Parity:** SQLite FTS5 (`dist/harness-index.sqlite`) and in-memory serverless bundle (`dist/bundle.json`)
- **Zero-Trust Seal:** RFC 8785 JCS canonicalization + RFC 6962 `0x00`/`0x01` SHA-256 Merkle root + RFC 8032 Ed25519 signature (`ML-DSA-65` reserved, `scope_and_non_leakage.proves_byte_commitment_only: true`)
- **Agent Interfaces:** REST API v1, Remote Streamable HTTP MCP (`POST /mcp`, 14 read-only tools, 3 resources), stdio MCP (`npm run mcp`), Scalar OpenAPI 3.1 docs (`/docs/`), local CLI (`src/cli.mjs`)
- **Web Workbench:** Vanilla Black Amethyst dark + Quartz Light toggle, 7 tabs, live in-browser WebCrypto Ed25519 + Merkle verifier

## Commands

```bash
npm run check          # Validate taxonomy, YAML schemas, graph invariants, hygiene, https URLs + locators
npm run build          # Compile Markdown corpus into dist/ (SQLite FTS5, bundle.json, API v1, signed manifest, web/)
npm test               # Run full node:test suite (schema, crypto tamper, parity, REST, MCP, CLI)
npm run verify         # Offline Ed25519 + JCS + Merkle + artifact + source file verifier
npm run verify:sources # Live arXiv API batch + HTTP HEAD/GET check over dist/api/v1/sources.json
npm run serve          # Start local HTTP server on http://127.0.0.1:4321
npm run mcp            # Start MCP server over stdio
```

## Corpus Schema Contract

Templates live in `templates/`:

- `techniques/<category>/<id>.md` ([templates/technique.md](templates/technique.md))
- `recipes/<id>.md` ([templates/recipe.md](templates/recipe.md))
- `playbooks/<id>.md` ([templates/playbook.md](templates/playbook.md))
- `open-problems/<id>.md` ([templates/open-problem.md](templates/open-problem.md))
- `labs/<id>.md` ([templates/lab.md](templates/lab.md))

See [taxonomy.yaml](taxonomy.yaml) for the exact enumerated pillars, categories, tiers, verdicts, regimes, axes, symptoms, and edge relations.

## Offline Verification & Signing Key Override

By default, `npm run build` generates an ephemeral Ed25519 keypair in memory and discards the private key after signing so no private keys are committed to git. For reproducible production releases, supply either `HARNESS_INDEX_ED25519_PRIVATE_KEY` (PKCS8 PEM or base64 32-byte seed) or `HARNESS_INDEX_ED25519_KEY_FILE`.

Verify offline:

```bash
node verify.mjs dist/api/v1/manifest.json
node verify.mjs dist/api/v1/manifest.json --artifacts-only
node verify.mjs dist/api/v1/manifest.json --expected-pubkey <hex-or-spki-b64>
```

The seal proves byte commitment only. It does not prove empirical truth or external source uptime.
