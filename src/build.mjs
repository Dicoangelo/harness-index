import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { validateCorpus } from './validate.mjs';
import { computeMerkleRoot, sha256Hex, signManifest } from './crypto.mjs';
import { buildOpenApiSpec } from './openapi.mjs';

function extractArxivId(url) {
  const m = String(url || '').match(/arxiv\.org\/(?:abs|pdf|html)\/([0-9]{4}\.[0-9]{4,5}(?:v[0-9]+)?)/i);
  return m ? m[1] : null;
}

function normalizeTechnique(doc) {
  const fm = doc.frontmatter;
  const edges = {
    requires: Array.isArray(fm.edges?.requires) ? [...fm.edges.requires].sort() : [],
    synergizes_with: Array.isArray(fm.edges?.synergizes_with) ? [...fm.edges.synergizes_with].sort() : [],
    conflicts_with: Array.isArray(fm.edges?.conflicts_with) ? [...fm.edges.conflicts_with].sort() : [],
    evolved_from: Array.isArray(fm.edges?.evolved_from) ? [...fm.edges.evolved_from].sort() : []
  };
  return {
    kind: 'technique',
    id: fm.id,
    path: doc.relPath,
    title: fm.title,
    pillar: fm.pillar,
    category: fm.category,
    era: String(fm.era),
    evidence_tier: fm.evidence_tier,
    verdict: fm.verdict,
    horizon_regimes: [...fm.horizon_regimes],
    optimizes: [...fm.optimizes],
    symptoms: [...fm.symptoms],
    summary: fm.summary,
    proof_cmd: fm.proof_cmd || null,
    proof_url: fm.proof_url || null,
    has_proof: Boolean(fm.proof_cmd || fm.proof_url),
    observations: fm.observations,
    edges,
    labs: Array.isArray(fm.labs) ? [...fm.labs] : [],
    tags: Array.isArray(fm.tags) ? [...fm.tags] : [],
    aliases: Array.isArray(fm.aliases) ? [...fm.aliases] : [],
    body: doc.body,
    sections: doc.sections,
    raw_sha256: sha256Hex(doc.raw)
  };
}

function normalizeRecipe(doc) {
  const fm = doc.frontmatter;
  return {
    kind: 'recipe',
    id: fm.id,
    path: doc.relPath,
    title: fm.title,
    pillar_focus: [...fm.pillar_focus],
    horizon_regime: fm.horizon_regime,
    evidence_tier: fm.evidence_tier,
    lab_id: fm.lab_id || null,
    repo_url: fm.repo_url || null,
    summary: fm.summary,
    techniques: [...fm.techniques],
    tradeoffs: [...fm.tradeoffs],
    avoid_symptoms: Array.isArray(fm.avoid_symptoms) ? [...fm.avoid_symptoms] : [],
    proof_cmd: fm.proof_cmd || null,
    updated: fm.updated || null,
    observations: fm.observations,
    body: doc.body,
    sections: doc.sections,
    raw_sha256: sha256Hex(doc.raw)
  };
}

function normalizePlaybook(doc) {
  const fm = doc.frontmatter;
  return {
    kind: 'playbook',
    id: fm.id,
    path: doc.relPath,
    title: fm.title,
    symptom: fm.symptom,
    severity: fm.severity,
    horizon_regimes: Array.isArray(fm.horizon_regimes) ? [...fm.horizon_regimes] : [],
    summary: fm.summary,
    signals: [...fm.signals],
    triage_steps: fm.triage_steps,
    mitigations: [...fm.mitigations],
    escalation_criteria: fm.escalation_criteria || null,
    observations: fm.observations,
    body: doc.body,
    sections: doc.sections,
    raw_sha256: sha256Hex(doc.raw)
  };
}

function normalizeOpenProblem(doc) {
  const fm = doc.frontmatter;
  return {
    kind: 'open_problem',
    id: fm.id,
    path: doc.relPath,
    title: fm.title,
    pillar: fm.pillar,
    status: fm.status,
    evidence_tier: fm.evidence_tier || 'T5',
    horizon_regimes: Array.isArray(fm.horizon_regimes) ? [...fm.horizon_regimes] : [],
    expired_assumption: fm.expired_assumption,
    model7_bottleneck: fm.model7_bottleneck,
    related_techniques: [...fm.related_techniques],
    symptoms: [...fm.symptoms],
    proposed_directions: Array.isArray(fm.proposed_directions) ? [...fm.proposed_directions] : [],
    summary: fm.summary,
    observations: fm.observations,
    body: doc.body,
    sections: doc.sections,
    raw_sha256: sha256Hex(doc.raw)
  };
}

function normalizeLab(doc) {
  const fm = doc.frontmatter;
  return {
    kind: 'lab',
    id: fm.id,
    path: doc.relPath,
    name: fm.name,
    category: fm.category,
    focus_pillars: [...fm.focus_pillars],
    primary_url: fm.primary_url,
    disclosure_cadence: fm.disclosure_cadence || null,
    safety_stance: fm.safety_stance || null,
    summary: fm.summary,
    signature_artifacts: [...fm.signature_artifacts],
    key_techniques: [...fm.key_techniques],
    recipes: Array.isArray(fm.recipes) ? [...fm.recipes] : [],
    updated: fm.updated || null,
    observations: fm.observations,
    body: doc.body,
    sections: doc.sections,
    raw_sha256: sha256Hex(doc.raw)
  };
}

function buildSources(allRecords) {
  const byUrl = new Map();
  for (const rec of allRecords) {
    for (const obs of rec.observations || []) {
      const url = obs.source_url;
      if (!byUrl.has(url)) {
        byUrl.set(url, {
          url,
          arxiv_id: extractArxivId(url),
          references: []
        });
      }
      byUrl.get(url).references.push({
        kind: rec.kind,
        id: rec.id,
        title: rec.title || rec.name,
        locator: obs.locator,
        claim: obs.claim,
        metric: obs.metric
      });
    }
  }
  return [...byUrl.values()].sort((a, b) => a.url.localeCompare(b.url));
}

function buildSourcesMarkdown(sources, version) {
  const lines = [
    '# Primary Sources Bibliography',
    '',
    `Generated automatically from \`harness-index\` v${version}. Every observation across techniques, recipes, playbooks, open problems, and lab dossiers requires a canonical \`https://\` source URL and an exact locator.`,
    '',
    `Total unique sources: **${sources.length}**`,
    ''
  ];

  const arxivSources = sources.filter((s) => s.arxiv_id);
  const webSources = sources.filter((s) => !s.arxiv_id);

  if (arxivSources.length > 0) {
    lines.push('## arXiv Preprints', '');
    for (const s of arxivSources) {
      const refs = s.references.map((r) => `\`${r.id}\` (${r.locator})`).join(', ');
      lines.push(`- [arXiv:${s.arxiv_id}](${s.url}): cited by ${refs}`);
    }
    lines.push('');
  }

  if (webSources.length > 0) {
    lines.push('## Lab Disclosures, Standards & Repositories', '');
    for (const s of webSources) {
      const refs = s.references.map((r) => `\`${r.id}\` (${r.locator})`).join(', ');
      lines.push(`- [${s.url}](${s.url}): cited by ${refs}`);
    }
    lines.push('');
  }

  return `${lines.join('\n')}`;
}

function buildLlmsTxt({ version, counts, taxonomy, baseUrl }) {
  return [
    '# harness-index',
    '',
    '> Zero-dependency Model-7 agent harness, safety, verification, and provenance index.',
    `> Version: ${version} | Techniques: ${counts.techniques} | Edges: ${counts.edges} | Recipes: ${counts.recipes} | Playbooks: ${counts.playbooks} | Open Problems: ${counts.open_problems} | Labs: ${counts.labs} | Sources: ${counts.sources}`,
    '',
    '## Machine-Readable Endpoints',
    `- Manifest (Ed25519 + Merkle sealed): ${baseUrl}/api/v1/manifest.json`,
    `- Full Index (JSONL): ${baseUrl}/api/v1/index.jsonl`,
    `- Lite-Graph (typed edges): ${baseUrl}/api/v1/graph.json`,
    `- Corpus & Graph Stats: ${baseUrl}/api/v1/stats`,
    `- Stack Recommender: ${baseUrl}/api/v1/recommend-stack?symptoms=silent-livelock`,
    `- Per-Entry Merkle Proof: ${baseUrl}/api/v1/merkle-proof/technique/p1-meta-vengine-mlock-lease`,
    `- Health & Seal Telemetry: ${baseUrl}/api/v1/health`,
    `- Sources Bibliography: ${baseUrl}/api/v1/sources.json`,
    `- OpenAPI 3.1 Spec: ${baseUrl}/api/v1/openapi.json`,
    `- Interactive API Docs (Scalar): ${baseUrl}/docs/`,
    `- Remote Streamable HTTP MCP: ${baseUrl}/mcp`,
    `- Agent Playbook: ${baseUrl}/AGENTS.md`,
    `- XML Sitemap: ${baseUrl}/sitemap.xml`,
    `- Robots Policy: ${baseUrl}/robots.txt`,
    '',
    '## Metaventions AI Ecosystem',
    '- Metaventions AI: https://www.metaventionsai.com/',
    '- The Convergence Horizon (13 verified frontier dispatches): https://horizon.metaventionsai.com/',
    '- Horizon Issue #013 (SeamForge v0.3 formal-to-physical seam): https://horizon.metaventionsai.com/horizon/2026-12-25-seamforge-v03-closing-formal-physical-seam',
    '- Horizon Issue #011 (PinForge cross-silo qLDPC & KV-cache compiler): https://horizon.metaventionsai.com/horizon/2026-12-22-cross-silo-compiler-qldpc-cavity-osd-dc-kv-cache',
    '- Command HQ & Zero-Upload Auditor: https://hq.metaventionsai.com/',
    '- SeamForge v0.3.0 (Lean 4.12 + Z3 + SymPy + Stim + CalculiX): https://github.com/Dicoangelo/seamforge',
    '- PinForge v1.6.0 (C++17 qLDPC Cavity-OSD + 7B Triton/MLX KV-cache): https://github.com/Dicoangelo/pinforge',
    '- PinDrop v1.0.0 (Cryptographic <8 KB Ed25519 + Merkle context capsules): https://github.com/Dicoangelo/pindrop',
    '',
    '## Six Pillars',
    ...taxonomy.pillars.map(
      (p) => `- ${p.id} ${p.label} (${p.slug}): ${p.categories.map((c) => c.id).join(', ')}`
    ),
    '',
    '## Verification',
    '- Offline verifier: `node verify.mjs dist/api/v1/manifest.json`',
    '- Cryptographic seal: RFC 8785 JCS + SHA-256 RFC 6962 (0x00/0x01) Merkle root + RFC 8032 Ed25519 (ML-DSA-65 reserved).',
    '- Scope: proves byte commitment only; does not prove empirical truth or external URL uptime.'
  ].join('\n') + '\n';
}

function buildAgentsPlaybook({ version, counts, baseUrl }) {
  return [
    '# harness-index Agent Playbook',
    '',
    `Version \`${version}\` | \`${counts.techniques}\` techniques | \`${counts.edges}\` typed edges | \`${counts.recipes}\` recipes | \`${counts.playbooks}\` playbooks | \`${counts.open_problems}\` open problems | \`${counts.labs}\` labs | \`${counts.sources}\` sources.`,
    '',
    '## Quick Connection',
    `- Remote MCP (Streamable HTTP JSON-RPC 2.0): \`${baseUrl}/mcp\``,
    '- Local MCP (stdio): `npm run mcp`',
    '- Offline Seal Verification: `node verify.mjs dist/api/v1/manifest.json`',
    '',
    '## 17 Read-Only MCP Tools',
    '1. `get_manifest`: return signed manifest summary, counts, and seal metadata',
    '2. `verify_manifest_seal`: recompute RFC 8785 JCS, Merkle root, and Ed25519 signature',
    '3. `get_merkle_proof`: generate and verify an O(log N) RFC 6962 Merkle inclusion proof for any entry (`kind`, `id`)',
    '4. `get_corpus_stats`: return pillar/tier/verdict/symptom distributions, proof coverage, and DAG/hub graph metrics',
    '5. `search_techniques`: filter by `q` (alias `query`), `pillar`, `category`, `horizon_regime`, `evidence_tier`, `verdict`, `symptom`, `tag`, `has_proof`, `sort` (`id|relevance|tier`), `offset`, `limit`',
    '6. `get_technique`: fetch full technique markdown record, observations, and typed neighbors',
    '7. `check_stack`: check a list of technique IDs for conflicts, direct + transitive missing prerequisites, auto-repaired stack, and recommended synergies',
    '8. `recommend_stack`: compute a conflict-free, prerequisite-closed harness stack for target symptoms, pillar, horizon regime, or optimization axes',
    '9. `trace_lineage`: trace directed `evolved_from`, `requires`, `synergizes_with`, and `conflicts_with` paths',
    '10. `diagnose_symptom`: map any of 13 Model-7 failure symptoms to playbooks, mitigations, and open problems',
    '11. `list_recipes`: list frontier harness stack recipes',
    '12. `get_recipe`: fetch a single recipe specification',
    '13. `diff_recipes`: compare two recipes side by side with stack check reports',
    '14. `list_playbooks`: list failure-mode triage playbooks',
    '15. `list_open_problems`: list expired assumptions and Model-7 bottlenecks',
    '16. `list_labs`: list frontier lab and open-source project dossiers',
    '17. `get_lab`: fetch a single lab dossier',
    '',
    '## 4 MCP Resources',
    '- `harness://manifest`',
    '- `harness://agents-playbook`',
    '- `harness://lite-graph`',
    '- `harness://taxonomy`',
    '',
    '## 3 MCP Prompts',
    '- `audit_harness_stack`: guided workflow to check compatibility, auto-repair prerequisites, and verify provenance for a proposed stack',
    '- `triage_model7_failure`: structured diagnostic workflow mapping a failure symptom to playbooks, mitigations, and recommended stacks',
    '- `design_frontier_harness`: end-to-end architecture synthesis for a target horizon regime and optimization axes',
    '',
    '## Citation Discipline',
    '- Every observation includes `source_url` (`https://`) and `locator`. Cite both.',
    '- Respect `scope_and_non_leakage.proves_byte_commitment_only`: the Ed25519 seal verifies byte integrity, never truth claims.',
    '',
    '## Metaventions AI Ecosystem',
    '- Metaventions AI: https://www.metaventionsai.com/',
    '- The Convergence Horizon: https://horizon.metaventionsai.com/',
    '- Command HQ & Zero-Upload Auditor: https://hq.metaventionsai.com/',
    '- SeamForge v0.3.0: https://github.com/Dicoangelo/seamforge',
    '- PinForge v1.6.0: https://github.com/Dicoangelo/pinforge',
    '- PinDrop v1.0.0: https://github.com/Dicoangelo/pindrop'
  ].join('\n') + '\n';
}

function buildSqliteDatabase(dbPath, { taxonomy, techniques, edges, recipes, playbooks, openProblems, labs, sources }) {
  fs.rmSync(dbPath, { force: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = DELETE;
    PRAGMA foreign_keys = ON;

    CREATE TABLE meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE techniques (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      pillar TEXT NOT NULL,
      category TEXT NOT NULL,
      era TEXT NOT NULL,
      evidence_tier TEXT NOT NULL,
      verdict TEXT NOT NULL,
      has_proof INTEGER NOT NULL,
      summary TEXT NOT NULL,
      json TEXT NOT NULL
    );

    CREATE INDEX idx_techniques_pillar ON techniques(pillar);
    CREATE INDEX idx_techniques_category ON techniques(category);
    CREATE INDEX idx_techniques_tier ON techniques(evidence_tier);
    CREATE INDEX idx_techniques_verdict ON techniques(verdict);

    CREATE VIRTUAL TABLE techniques_fts USING fts5(
      id,
      title,
      summary,
      body,
      category,
      pillar,
      symptoms,
      horizon_regimes,
      optimizes,
      tags,
      aliases,
      tokenize = 'unicode61'
    );

    CREATE TABLE edges (
      source_id TEXT NOT NULL,
      relation TEXT NOT NULL,
      target_id TEXT NOT NULL,
      PRIMARY KEY (source_id, relation, target_id)
    );

    CREATE INDEX idx_edges_source ON edges(source_id);
    CREATE INDEX idx_edges_target ON edges(target_id);
    CREATE INDEX idx_edges_relation ON edges(relation);

    CREATE TABLE recipes (id TEXT PRIMARY KEY, json TEXT NOT NULL);
    CREATE TABLE playbooks (id TEXT PRIMARY KEY, symptom TEXT NOT NULL, json TEXT NOT NULL);
    CREATE TABLE open_problems (id TEXT PRIMARY KEY, pillar TEXT NOT NULL, json TEXT NOT NULL);
    CREATE TABLE labs (id TEXT PRIMARY KEY, json TEXT NOT NULL);
    CREATE TABLE sources (url TEXT PRIMARY KEY, arxiv_id TEXT, json TEXT NOT NULL);
  `);

  const insertTech = db.prepare(`
    INSERT INTO techniques (id, title, pillar, category, era, evidence_tier, verdict, has_proof, summary, json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertFts = db.prepare(`
    INSERT INTO techniques_fts (id, title, summary, body, category, pillar, symptoms, horizon_regimes, optimizes, tags, aliases)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const t of techniques) {
    insertTech.run(
      t.id,
      t.title,
      t.pillar,
      t.category,
      t.era,
      t.evidence_tier,
      t.verdict,
      t.has_proof ? 1 : 0,
      t.summary,
      JSON.stringify(t)
    );
    insertFts.run(
      t.id,
      t.title,
      t.summary,
      t.body,
      t.category,
      t.pillar,
      t.symptoms.join(' '),
      t.horizon_regimes.join(' '),
      t.optimizes.join(' '),
      t.tags.join(' '),
      (t.aliases || []).join(' ')
    );
  }

  const insertEdge = db.prepare('INSERT INTO edges (source_id, relation, target_id) VALUES (?, ?, ?)');
  for (const e of edges) {
    insertEdge.run(e.source, e.relation, e.target);
  }

  const insertRecipe = db.prepare('INSERT INTO recipes (id, json) VALUES (?, ?)');
  for (const r of recipes) insertRecipe.run(r.id, JSON.stringify(r));

  const insertPlaybook = db.prepare('INSERT INTO playbooks (id, symptom, json) VALUES (?, ?, ?)');
  for (const p of playbooks) insertPlaybook.run(p.id, p.symptom, JSON.stringify(p));

  const insertProblem = db.prepare('INSERT INTO open_problems (id, pillar, json) VALUES (?, ?, ?)');
  for (const o of openProblems) insertProblem.run(o.id, o.pillar, JSON.stringify(o));

  const insertLab = db.prepare('INSERT INTO labs (id, json) VALUES (?, ?)');
  for (const l of labs) insertLab.run(l.id, JSON.stringify(l));

  const insertSource = db.prepare('INSERT INTO sources (url, arxiv_id, json) VALUES (?, ?, ?)');
  for (const s of sources) insertSource.run(s.url, s.arxiv_id, JSON.stringify(s));

  db.prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('taxonomy', JSON.stringify(taxonomy.raw));
  db.close();
}

function copyWebAssets(rootDir, distWebDir) {
  const webDir = path.join(rootDir, 'web');
  if (!fs.existsSync(webDir)) return;
  fs.mkdirSync(distWebDir, { recursive: true });
  for (const entry of fs.readdirSync(webDir, { withFileTypes: true })) {
    const src = path.join(webDir, entry.name);
    const dst = path.join(distWebDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(src, dst);
    } else if (entry.isFile()) {
      fs.copyFileSync(src, dst);
    }
  }
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}

export function buildIndex(rootDir, { baseUrl = 'https://index.metaventionsai.com', distDir: customDistDir = null, writeSourcesMd = true } = {}) {
  const validation = validateCorpus(rootDir);
  if (!validation.ok) {
    const msg = `Cannot build invalid corpus (${validation.errors.length} errors):\n${validation.errors.map((e) => `  - ${e}`).join('\n')}`;
    throw new Error(msg);
  }

  const { taxonomy, corpus } = validation;
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  const version = String(pkg.version || taxonomy.version || '0.3.0');

  const techniques = corpus.techniques.map(normalizeTechnique).sort((a, b) => a.id.localeCompare(b.id));
  const recipes = corpus.recipes.map(normalizeRecipe).sort((a, b) => a.id.localeCompare(b.id));
  const playbooks = corpus.playbooks.map(normalizePlaybook).sort((a, b) => a.id.localeCompare(b.id));
  const openProblems = corpus.openProblems.map(normalizeOpenProblem).sort((a, b) => a.id.localeCompare(b.id));
  const labs = corpus.labs.map(normalizeLab).sort((a, b) => a.id.localeCompare(b.id));

  const edges = [];
  for (const t of techniques) {
    for (const [relation, targets] of Object.entries(t.edges)) {
      for (const target of targets) {
        edges.push({ source: t.id, relation, target });
      }
    }
  }
  edges.sort((a, b) => `${a.source}|${a.relation}|${a.target}`.localeCompare(`${b.source}|${b.relation}|${b.target}`));

  const allRecords = [...techniques, ...recipes, ...playbooks, ...openProblems, ...labs];
  const sources = buildSources(allRecords);

  const counts = {
    techniques: techniques.length,
    edges: edges.length,
    recipes: recipes.length,
    playbooks: playbooks.length,
    open_problems: openProblems.length,
    labs: labs.length,
    sources: sources.length
  };

  const distDir = customDistDir ? path.resolve(customDistDir) : path.join(rootDir, 'dist');
  const apiDir = path.join(distDir, 'api', 'v1');
  const distWebDir = path.join(distDir, 'web');
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(apiDir, { recursive: true });

  // index.jsonl
  const jsonlLines = allRecords.map((rec) => JSON.stringify(rec));
  const indexJsonl = `${jsonlLines.join('\n')}${jsonlLines.length ? '\n' : ''}`;
  fs.writeFileSync(path.join(apiDir, 'index.jsonl'), indexJsonl, 'utf8');

  // graph.json
  const graphDoc = {
    version,
    counts: { nodes: techniques.length, edges: edges.length },
    relations: taxonomy.raw.edge_relations,
    nodes: techniques.map((t) => ({
      id: t.id,
      title: t.title,
      pillar: t.pillar,
      category: t.category,
      evidence_tier: t.evidence_tier,
      verdict: t.verdict,
      symptoms: t.symptoms,
      horizon_regimes: t.horizon_regimes,
      has_proof: t.has_proof
    })),
    edges
  };
  const graphJson = `${JSON.stringify(graphDoc, null, 2)}\n`;
  fs.writeFileSync(path.join(apiDir, 'graph.json'), graphJson, 'utf8');

  // sources.json
  const sourcesDoc = {
    version,
    count: sources.length,
    sources
  };
  const sourcesJson = `${JSON.stringify(sourcesDoc, null, 2)}\n`;
  fs.writeFileSync(path.join(apiDir, 'sources.json'), sourcesJson, 'utf8');

  // openapi.json
  const openapiDoc = buildOpenApiSpec({ version, baseUrl });
  const openapiJson = `${JSON.stringify(openapiDoc, null, 2)}\n`;
  fs.writeFileSync(path.join(apiDir, 'openapi.json'), openapiJson, 'utf8');

  // llms.txt & AGENTS.md & SOURCES.md
  const llmsTxt = buildLlmsTxt({ version, counts, taxonomy, baseUrl });
  const agentsPlaybook = buildAgentsPlaybook({ version, counts, baseUrl });
  const sourcesMd = buildSourcesMarkdown(sources, version);
  fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsTxt, 'utf8');
  fs.writeFileSync(path.join(distDir, 'AGENTS.md'), agentsPlaybook, 'utf8');
  if (writeSourcesMd) {
    fs.writeFileSync(path.join(rootDir, 'SOURCES.md'), sourcesMd, 'utf8');
  }

  // Merkle entries over all canonical corpus markdown files
  const merkleEntries = allRecords
    .map((rec) => ({
      kind: rec.kind,
      id: rec.id,
      path: rec.path,
      sha256: rec.raw_sha256
    }))
    .sort((a, b) => {
      const ka = `${a.kind}:${a.id}`;
      const kb = `${b.kind}:${b.id}`;
      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });

  const merkleRoot = computeMerkleRoot(merkleEntries);
  const signedPayload = {
    name: 'harness-index',
    version,
    schema_version: taxonomy.version,
    built_at: new Date().toISOString(),
    base_url: baseUrl,
    counts,
    pillars: taxonomy.pillars.map((p) => ({
      id: p.id,
      slug: p.slug,
      label: p.label,
      categories: p.categories.map((c) => c.id)
    })),
    merkle_root: merkleRoot,
    artifact_sha256: {
      'index.jsonl': sha256Hex(indexJsonl),
      'graph.json': sha256Hex(graphJson),
      'sources.json': sha256Hex(sourcesJson),
      'openapi.json': sha256Hex(openapiJson)
    },
    entries: merkleEntries
  };

  const manifest = signManifest(signedPayload);
  const manifestJson = `${JSON.stringify(manifest, null, 2)}\n`;
  fs.writeFileSync(path.join(apiDir, 'manifest.json'), manifestJson, 'utf8');

  // SQLite FTS5 store
  const sqlitePath = path.join(distDir, 'harness-index.sqlite');
  buildSqliteDatabase(sqlitePath, {
    taxonomy,
    techniques,
    edges,
    recipes,
    playbooks,
    openProblems,
    labs,
    sources
  });

  // In-memory parity bundle for serverless/edge runtimes
  const bundle = {
    version,
    taxonomy: taxonomy.raw,
    manifest,
    graph: graphDoc,
    sources_doc: sourcesDoc,
    openapi: openapiDoc,
    index_jsonl: indexJsonl,
    llms_txt: llmsTxt,
    agents_md: agentsPlaybook,
    techniques,
    edges,
    recipes,
    playbooks,
    open_problems: openProblems,
    labs,
    sources
  };
  fs.writeFileSync(path.join(distDir, 'bundle.json'), `${JSON.stringify(bundle)}\n`, 'utf8');

  // Static web workbench
  copyWebAssets(rootDir, distWebDir);

  return {
    version,
    counts,
    merkle_root: merkleRoot,
    key_id: manifest.seal.key_id,
    distDir
  };
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const result = buildIndex(rootDir);
  console.log(
    `BUILD OK v${result.version}: techniques=${result.counts.techniques} edges=${result.counts.edges} recipes=${result.counts.recipes} playbooks=${result.counts.playbooks} open_problems=${result.counts.open_problems} labs=${result.counts.labs} sources=${result.counts.sources} merkle=${result.merkle_root.slice(0, 16)}... key_id=${result.key_id}`
  );
}
