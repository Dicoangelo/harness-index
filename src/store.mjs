import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { verifyManifestSeal } from './crypto.mjs';

function tokenizeQuery(q) {
  return String(q || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function toFtsMatchExpression(q) {
  const tokens = tokenizeQuery(q);
  if (tokens.length === 0) return null;
  return tokens.map((t) => `"${t}"*`).join(' AND ');
}

function buildLineage(id, techniquesById, edges) {
  if (!techniquesById.has(id)) return null;
  const outgoing = new Map();
  const incoming = new Map();
  for (const e of edges) {
    if (!outgoing.has(e.source)) outgoing.set(e.source, []);
    outgoing.get(e.source).push(e);
    if (!incoming.has(e.target)) incoming.set(e.target, []);
    incoming.get(e.target).push(e);
  }

  const bfs = (start, adj, relFilter) => {
    const visited = new Set([start]);
    const queue = [{ id: start, depth: 0 }];
    const result = [];
    while (queue.length > 0) {
      const curr = queue.shift();
      for (const e of adj.get(curr.id) || []) {
        if (e.relation !== relFilter) continue;
        const nextId = adj === outgoing ? e.target : e.source;
        if (visited.has(nextId)) continue;
        visited.add(nextId);
        const node = techniquesById.get(nextId);
        result.push({ id: nextId, title: node?.title || nextId, depth: curr.depth + 1 });
        queue.push({ id: nextId, depth: curr.depth + 1 });
      }
    }
    return result;
  };

  const outEdges = outgoing.get(id) || [];
  const inEdges = incoming.get(id) || [];

  const summarizeIds = (list) =>
    [...new Set(list)].sort().map((tid) => ({ id: tid, title: techniquesById.get(tid)?.title || tid }));

  return {
    id,
    title: techniquesById.get(id).title,
    ancestors: bfs(id, outgoing, 'evolved_from'),
    descendants: bfs(id, incoming, 'evolved_from'),
    requires: summarizeIds(outEdges.filter((e) => e.relation === 'requires').map((e) => e.target)),
    required_by: summarizeIds(inEdges.filter((e) => e.relation === 'requires').map((e) => e.source)),
    synergizes_with: summarizeIds([
      ...outEdges.filter((e) => e.relation === 'synergizes_with').map((e) => e.target),
      ...inEdges.filter((e) => e.relation === 'synergizes_with').map((e) => e.source)
    ]),
    conflicts_with: summarizeIds([
      ...outEdges.filter((e) => e.relation === 'conflicts_with').map((e) => e.target),
      ...inEdges.filter((e) => e.relation === 'conflicts_with').map((e) => e.source)
    ]),
    direct_edges: [...outEdges, ...inEdges]
  };
}

function runCheckStack(inputIds, techniquesById, edges) {
  const uniqueIds = [...new Set(inputIds.map((s) => s.trim()).filter(Boolean))];
  const selected = new Set(uniqueIds.filter((id) => techniquesById.has(id)));
  const unknown_ids = uniqueIds.filter((id) => !techniquesById.has(id));

  const conflicts = [];
  const missing_requirements = [];
  const synergies = [];
  const lineage_links = [];
  const seenUndirected = new Set();

  for (const e of edges) {
    if (e.relation === 'conflicts_with' && selected.has(e.source) && selected.has(e.target)) {
      const key = [e.source, e.target].sort().join('|');
      if (!seenUndirected.has(`c:${key}`)) {
        seenUndirected.add(`c:${key}`);
        conflicts.push({
          source: e.source,
          target: e.target,
          source_title: techniquesById.get(e.source).title,
          target_title: techniquesById.get(e.target).title
        });
      }
    }
    if (e.relation === 'requires' && selected.has(e.source) && !selected.has(e.target)) {
      missing_requirements.push({
        technique: e.source,
        technique_title: techniquesById.get(e.source).title,
        requires: e.target,
        requires_title: techniquesById.get(e.target).title
      });
    }
    if (e.relation === 'synergizes_with' && selected.has(e.source) && selected.has(e.target)) {
      const key = [e.source, e.target].sort().join('|');
      if (!seenUndirected.has(`s:${key}`)) {
        seenUndirected.add(`s:${key}`);
        synergies.push({
          source: e.source,
          target: e.target,
          source_title: techniquesById.get(e.source).title,
          target_title: techniquesById.get(e.target).title
        });
      }
    }
    if (e.relation === 'evolved_from' && selected.has(e.source) && selected.has(e.target)) {
      lineage_links.push({
        source: e.source,
        target: e.target
      });
    }
  }

  const coveredSymptoms = new Set();
  const coveredAxes = new Set();
  const coveredPillars = new Set();
  for (const id of selected) {
    const t = techniquesById.get(id);
    for (const s of t.symptoms) coveredSymptoms.add(s);
    for (const a of t.optimizes) coveredAxes.add(a);
    coveredPillars.add(t.pillar);
  }

  let status = 'clean';
  if (conflicts.length > 0) status = 'conflict';
  else if (missing_requirements.length > 0) status = 'missing-requirements';

  return {
    status,
    checked_ids: [...selected].sort(),
    unknown_ids: unknown_ids.sort(),
    conflicts,
    missing_requirements,
    synergies,
    lineage_links,
    covered_pillars: [...coveredPillars].sort(),
    covered_axes: [...coveredAxes].sort(),
    covered_symptoms: [...coveredSymptoms].sort()
  };
}

function summarizeTechnique(t) {
  return {
    id: t.id,
    title: t.title,
    pillar: t.pillar,
    category: t.category,
    era: t.era,
    evidence_tier: t.evidence_tier,
    verdict: t.verdict,
    horizon_regimes: t.horizon_regimes,
    optimizes: t.optimizes,
    symptoms: t.symptoms,
    summary: t.summary,
    has_proof: t.has_proof,
    proof_cmd: t.proof_cmd,
    proof_url: t.proof_url,
    observation_count: (t.observations || []).length,
    tags: t.tags
  };
}

function matchesFacets(t, filters) {
  if (filters.pillar && t.pillar !== filters.pillar) return false;
  if (filters.category && t.category !== filters.category) return false;
  if (filters.evidence_tier && t.evidence_tier !== filters.evidence_tier) return false;
  if (filters.verdict && t.verdict !== filters.verdict) return false;
  if (filters.horizon_regime && !t.horizon_regimes.includes(filters.horizon_regime)) return false;
  if (filters.symptom && !t.symptoms.includes(filters.symptom)) return false;
  if (filters.has_proof === true && !t.has_proof) return false;
  if (filters.has_proof === false && t.has_proof) return false;
  return true;
}

function buildDiffRecipes(recipeA, recipeB, techniquesById, edges) {
  const setA = new Set(recipeA.techniques);
  const setB = new Set(recipeB.techniques);
  const shared = [...setA].filter((id) => setB.has(id)).sort();
  const onlyA = [...setA].filter((id) => !setB.has(id)).sort();
  const onlyB = [...setB].filter((id) => !setA.has(id)).sort();
  const sharedPillars = recipeA.pillar_focus.filter((p) => recipeB.pillar_focus.includes(p)).sort();
  const sharedSymptoms = recipeA.avoid_symptoms.filter((s) => recipeB.avoid_symptoms.includes(s)).sort();

  const labelize = (ids) => ids.map((id) => ({ id, title: techniquesById.get(id)?.title || id }));

  return {
    recipe_a: {
      id: recipeA.id,
      title: recipeA.title,
      horizon_regime: recipeA.horizon_regime,
      evidence_tier: recipeA.evidence_tier,
      pillar_focus: recipeA.pillar_focus,
      tradeoffs: recipeA.tradeoffs,
      avoid_symptoms: recipeA.avoid_symptoms
    },
    recipe_b: {
      id: recipeB.id,
      title: recipeB.title,
      horizon_regime: recipeB.horizon_regime,
      evidence_tier: recipeB.evidence_tier,
      pillar_focus: recipeB.pillar_focus,
      tradeoffs: recipeB.tradeoffs,
      avoid_symptoms: recipeB.avoid_symptoms
    },
    shared_techniques: labelize(shared),
    only_in_a: labelize(onlyA),
    only_in_b: labelize(onlyB),
    shared_pillars: sharedPillars,
    shared_symptoms_avoided: sharedSymptoms,
    stack_check_a: runCheckStack(recipeA.techniques, techniquesById, edges),
    stack_check_b: runCheckStack(recipeB.techniques, techniquesById, edges)
  };
}

function buildBaseApi(data) {
  const techniquesById = new Map(data.techniques.map((t) => [t.id, t]));
  const recipesById = new Map(data.recipes.map((r) => [r.id, r]));
  const labsById = new Map(data.labs.map((l) => [l.id, l]));

  return {
    getManifest: () => data.manifest,
    verifySeal: () => verifyManifestSeal(data.manifest),
    getGraph: () => data.graph,
    getSources: () => data.sources_doc,
    getOpenApi: () => data.openapi,
    getIndexJsonl: () => data.index_jsonl,
    getLlmsTxt: () => data.llms_txt,
    getAgentsMd: () => data.agents_md,
    getTaxonomy: () => data.taxonomy,
    getTechnique: (id) => {
      const t = techniquesById.get(id);
      if (!t) return null;
      return {
        ...t,
        neighbors: buildLineage(id, techniquesById, data.edges)
      };
    },
    checkStack: (ids) => runCheckStack(ids, techniquesById, data.edges),
    traceLineage: (id) => buildLineage(id, techniquesById, data.edges),
    diagnoseSymptom: (symptom) => {
      const playbooks = data.playbooks.filter((p) => p.symptom === symptom);
      const techniques = data.techniques.filter((t) => t.symptoms.includes(symptom)).map(summarizeTechnique);
      const openProblems = data.open_problems.filter((o) => o.symptoms.includes(symptom));
      const recipes = data.recipes.filter((r) => r.avoid_symptoms.includes(symptom));
      return {
        symptom,
        playbook_count: playbooks.length,
        mitigation_technique_count: techniques.length,
        open_problem_count: openProblems.length,
        playbooks,
        techniques,
        open_problems: openProblems,
        recipes_avoiding: recipes.map((r) => ({ id: r.id, title: r.title, horizon_regime: r.horizon_regime }))
      };
    },
    listRecipes: () => [...data.recipes],
    getRecipe: (id) => recipesById.get(id) || null,
    diffRecipes: (idA, idB) => {
      const a = recipesById.get(idA);
      const b = recipesById.get(idB);
      if (!a || !b) return null;
      return buildDiffRecipes(a, b, techniquesById, data.edges);
    },
    listPlaybooks: () => [...data.playbooks],
    listOpenProblems: () => [...data.open_problems],
    listLabs: () => [...data.labs],
    getLab: (id) => labsById.get(id) || null
  };
}

export class MemoryStore {
  constructor(bundle) {
    this.kind = 'memory';
    this.bundle = bundle;
    this.api = buildBaseApi(bundle);
  }

  static fromFile(bundlePath) {
    const raw = fs.readFileSync(bundlePath, 'utf8');
    return new MemoryStore(JSON.parse(raw));
  }

  getManifest() { return this.api.getManifest(); }
  verifySeal() { return this.api.verifySeal(); }
  getGraph() { return this.api.getGraph(); }
  getSources() { return this.api.getSources(); }
  getOpenApi() { return this.api.getOpenApi(); }
  getIndexJsonl() { return this.api.getIndexJsonl(); }
  getLlmsTxt() { return this.api.getLlmsTxt(); }
  getAgentsMd() { return this.api.getAgentsMd(); }
  getTaxonomy() { return this.api.getTaxonomy(); }
  getTechnique(id) { return this.api.getTechnique(id); }
  checkStack(ids) { return this.api.checkStack(ids); }
  traceLineage(id) { return this.api.traceLineage(id); }
  diagnoseSymptom(symptom) { return this.api.diagnoseSymptom(symptom); }
  listRecipes() { return this.api.listRecipes(); }
  getRecipe(id) { return this.api.getRecipe(id); }
  diffRecipes(a, b) { return this.api.diffRecipes(a, b); }
  listPlaybooks() { return this.api.listPlaybooks(); }
  listOpenProblems() { return this.api.listOpenProblems(); }
  listLabs() { return this.api.listLabs(); }
  getLab(id) { return this.api.getLab(id); }

  searchTechniques(filters = {}) {
    const limit = Math.min(Math.max(Number(filters.limit || 50), 1), 200);
    const tokens = tokenizeQuery(filters.q);

    let items = this.bundle.techniques.filter((t) => matchesFacets(t, filters));
    if (tokens.length > 0) {
      items = items.filter((t) => {
        const hay = [
          t.id,
          t.title,
          t.summary,
          t.body,
          t.category,
          t.pillar,
          t.symptoms.join(' '),
          t.horizon_regimes.join(' '),
          t.optimizes.join(' '),
          t.tags.join(' ')
        ]
          .join(' ')
          .toLowerCase();
        const words = tokenizeQuery(hay);
        return tokens.every((tok) => words.some((w) => w.startsWith(tok)));
      });
    }

    items.sort((a, b) => a.id.localeCompare(b.id));
    const sliced = items.slice(0, limit).map(summarizeTechnique);
    return {
      total: items.length,
      limit,
      results: sliced
    };
  }

  close() {}
}

export class SqliteStore {
  constructor(sqlitePath, bundle) {
    this.kind = 'sqlite';
    this.db = new DatabaseSync(sqlitePath, { readOnly: true });
    this.bundle = bundle;
    this.api = buildBaseApi(bundle);
  }

  static fromFiles(sqlitePath, bundlePath) {
    const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
    return new SqliteStore(sqlitePath, bundle);
  }

  getManifest() { return this.api.getManifest(); }
  verifySeal() { return this.api.verifySeal(); }
  getGraph() { return this.api.getGraph(); }
  getSources() { return this.api.getSources(); }
  getOpenApi() { return this.api.getOpenApi(); }
  getIndexJsonl() { return this.api.getIndexJsonl(); }
  getLlmsTxt() { return this.api.getLlmsTxt(); }
  getAgentsMd() { return this.api.getAgentsMd(); }
  getTaxonomy() { return this.api.getTaxonomy(); }
  #readEdges() {
    return this.db
      .prepare('SELECT source_id AS source, relation, target_id AS target FROM edges ORDER BY source_id ASC, relation ASC, target_id ASC')
      .all()
      .map((r) => ({ source: r.source, relation: r.relation, target: r.target }));
  }
  getTechnique(id) {
    const row = this.db.prepare('SELECT json FROM techniques WHERE id = ?').get(id);
    if (!row) return null;
    const t = JSON.parse(row.json);
    const techniquesById = new Map(this.bundle.techniques.map((x) => [x.id, x]));
    return {
      ...t,
      neighbors: buildLineage(id, techniquesById, this.#readEdges())
    };
  }
  checkStack(ids) {
    const techniquesById = new Map(this.bundle.techniques.map((x) => [x.id, x]));
    return runCheckStack(ids, techniquesById, this.#readEdges());
  }
  traceLineage(id) {
    const techniquesById = new Map(this.bundle.techniques.map((x) => [x.id, x]));
    return buildLineage(id, techniquesById, this.#readEdges());
  }
  diagnoseSymptom(symptom) { return this.api.diagnoseSymptom(symptom); }
  listRecipes() {
    return this.db.prepare('SELECT json FROM recipes ORDER BY id ASC').all().map((r) => JSON.parse(r.json));
  }
  getRecipe(id) {
    const row = this.db.prepare('SELECT json FROM recipes WHERE id = ?').get(id);
    return row ? JSON.parse(row.json) : null;
  }
  diffRecipes(a, b) { return this.api.diffRecipes(a, b); }
  listPlaybooks() {
    return this.db.prepare('SELECT json FROM playbooks ORDER BY id ASC').all().map((r) => JSON.parse(r.json));
  }
  listOpenProblems() {
    return this.db.prepare('SELECT json FROM open_problems ORDER BY id ASC').all().map((r) => JSON.parse(r.json));
  }
  listLabs() {
    return this.db.prepare('SELECT json FROM labs ORDER BY id ASC').all().map((r) => JSON.parse(r.json));
  }
  getLab(id) {
    const row = this.db.prepare('SELECT json FROM labs WHERE id = ?').get(id);
    return row ? JSON.parse(row.json) : null;
  }

  searchTechniques(filters = {}) {
    const limit = Math.min(Math.max(Number(filters.limit || 50), 1), 200);
    const ftsExpr = toFtsMatchExpression(filters.q);

    let rows;
    if (ftsExpr) {
      rows = this.db
        .prepare(
          `SELECT t.json
           FROM techniques_fts f
           JOIN techniques t ON t.id = f.id
           WHERE techniques_fts MATCH ?
           ORDER BY t.id ASC`
        )
        .all(ftsExpr);
    } else {
      rows = this.db.prepare('SELECT json FROM techniques ORDER BY id ASC').all();
    }

    const items = rows.map((r) => JSON.parse(r.json)).filter((t) => matchesFacets(t, filters));
    const sliced = items.slice(0, limit).map(summarizeTechnique);
    return {
      total: items.length,
      limit,
      results: sliced
    };
  }

  close() {
    this.db.close();
  }
}
