import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { generateMerkleProof, verifyManifestSeal, verifyMerkleProof } from './crypto.mjs';

const TIER_RANK = { T1: 1, T2: 2, T3: 3, T4: 4, T5: 5 };
const TIER_WEIGHT = { T1: 2.0, T2: 1.5, T3: 1.0, T4: 0.5, T5: 0.25 };
const VERDICT_WEIGHT = {
  'necessary-at-frontier': 3.0,
  'scales-up': 2.0,
  'regime-dependent': 1.0,
  'open-research': 0.5,
  'fails-at-model-7': -10.0
};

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

  // Transitive requires closure + conflict-aware auto-repair
  const requiresAdj = new Map();
  const conflictAdj = new Map();
  const synergyAdj = new Map();
  for (const e of edges) {
    if (e.relation === 'requires') {
      if (!requiresAdj.has(e.source)) requiresAdj.set(e.source, []);
      requiresAdj.get(e.source).push(e.target);
    } else if (e.relation === 'conflicts_with') {
      if (!conflictAdj.has(e.source)) conflictAdj.set(e.source, new Set());
      if (!conflictAdj.has(e.target)) conflictAdj.set(e.target, new Set());
      conflictAdj.get(e.source).add(e.target);
      conflictAdj.get(e.target).add(e.source);
    } else if (e.relation === 'synergizes_with') {
      if (!synergyAdj.has(e.source)) synergyAdj.set(e.source, new Set());
      if (!synergyAdj.has(e.target)) synergyAdj.set(e.target, new Set());
      synergyAdj.get(e.source).add(e.target);
      synergyAdj.get(e.target).add(e.source);
    }
  }

  const visited = new Set(selected);
  const transMap = new Map(); // id -> { id, title, depth, required_by: Set }
  const queue = [...selected].sort().map((id) => ({ id, depth: 0 }));
  while (queue.length > 0) {
    const curr = queue.shift();
    for (const reqId of requiresAdj.get(curr.id) || []) {
      if (selected.has(reqId)) continue;
      if (!transMap.has(reqId)) {
        transMap.set(reqId, {
          id: reqId,
          title: techniquesById.get(reqId)?.title || reqId,
          depth: curr.depth + 1,
          required_by: new Set([curr.id])
        });
      } else {
        transMap.get(reqId).required_by.add(curr.id);
      }
      if (!visited.has(reqId)) {
        visited.add(reqId);
        queue.push({ id: reqId, depth: curr.depth + 1 });
      }
    }
  }

  const transitive_missing_requirements = [...transMap.values()]
    .map((m) => ({
      id: m.id,
      title: m.title,
      depth: m.depth,
      required_by: [...m.required_by].sort()
    }))
    .sort((a, b) => a.depth - b.depth || a.id.localeCompare(b.id));

  const repairedSet = new Set(selected);
  const repair_blocked_by_conflict = [];
  for (const req of transitive_missing_requirements) {
    const confs = conflictAdj.get(req.id);
    let blocker = null;
    if (confs) {
      for (const existing of [...repairedSet].sort()) {
        if (confs.has(existing)) {
          blocker = existing;
          break;
        }
      }
    }
    if (blocker) {
      repair_blocked_by_conflict.push({
        candidate: req.id,
        candidate_title: req.title,
        conflicts_with: blocker,
        conflicts_with_title: techniquesById.get(blocker)?.title || blocker
      });
    } else {
      repairedSet.add(req.id);
    }
  }

  // Top non-conflicting synergies not already in stack
  const synScores = new Map();
  for (const id of selected) {
    for (const partner of synergyAdj.get(id) || []) {
      if (selected.has(partner)) continue;
      const confs = conflictAdj.get(partner);
      if (confs && [...selected].some((s) => confs.has(s))) continue;
      if (!synScores.has(partner)) synScores.set(partner, new Set());
      synScores.get(partner).add(id);
    }
  }
  const recommended_synergies = [...synScores.entries()]
    .map(([id, partners]) => {
      const node = techniquesById.get(id);
      return {
        id,
        title: node?.title || id,
        pillar: node?.pillar || null,
        evidence_tier: node?.evidence_tier || 'T5',
        synergy_count: partners.size,
        synergizes_with: [...partners].sort()
      };
    })
    .sort(
      (a, b) =>
        b.synergy_count - a.synergy_count ||
        (TIER_RANK[a.evidence_tier] || 9) - (TIER_RANK[b.evidence_tier] || 9) ||
        a.id.localeCompare(b.id)
    )
    .slice(0, 5);

  let status = 'clean';
  if (conflicts.length > 0) status = 'conflict';
  else if (missing_requirements.length > 0 || transitive_missing_requirements.length > 0) status = 'missing-requirements';

  return {
    status,
    checked_ids: [...selected].sort(),
    unknown_ids: unknown_ids.sort(),
    conflicts,
    missing_requirements,
    transitive_missing_requirements,
    auto_repaired_stack: [...repairedSet].sort(),
    repair_blocked_by_conflict,
    synergies,
    recommended_synergies,
    lineage_links,
    covered_pillars: [...coveredPillars].sort(),
    covered_axes: [...coveredAxes].sort(),
    covered_symptoms: [...coveredSymptoms].sort()
  };
}

function runRecommendStack(options = {}, techniques, techniquesById, edges) {
  const reqSymptoms = [...new Set((options.symptoms || []).map((s) => String(s).trim()).filter(Boolean))].sort();
  const reqAxes = [...new Set((options.optimizes || []).map((a) => String(a).trim()).filter(Boolean))].sort();
  const pillar = options.pillar ? String(options.pillar).trim() : '';
  const horizonRegime = options.horizon_regime ? String(options.horizon_regime).trim() : '';
  const proofOnly = Boolean(options.proof_only);
  const maxTech = Math.min(Math.max(Number(options.max_techniques || 6), 1), 15);

  const requiresAdj = new Map();
  const conflictAdj = new Map();
  const synergyAdj = new Map();
  for (const e of edges) {
    if (e.relation === 'requires') {
      if (!requiresAdj.has(e.source)) requiresAdj.set(e.source, []);
      requiresAdj.get(e.source).push(e.target);
    } else if (e.relation === 'conflicts_with') {
      if (!conflictAdj.has(e.source)) conflictAdj.set(e.source, new Set());
      if (!conflictAdj.has(e.target)) conflictAdj.set(e.target, new Set());
      conflictAdj.get(e.source).add(e.target);
      conflictAdj.get(e.target).add(e.source);
    } else if (e.relation === 'synergizes_with') {
      if (!synergyAdj.has(e.source)) synergyAdj.set(e.source, new Set());
      if (!synergyAdj.has(e.target)) synergyAdj.set(e.target, new Set());
      synergyAdj.get(e.source).add(e.target);
      synergyAdj.get(e.target).add(e.source);
    }
  }

  const getClosure = (startId) => {
    const closure = new Set([startId]);
    const queue = [startId];
    while (queue.length > 0) {
      const curr = queue.shift();
      for (const req of requiresAdj.get(curr) || []) {
        if (!closure.has(req) && techniquesById.has(req)) {
          closure.add(req);
          queue.push(req);
        }
      }
    }
    return closure;
  };

  const isConflictFree = (combinedSet) => {
    for (const id of combinedSet) {
      const confs = conflictAdj.get(id);
      if (!confs) continue;
      for (const other of combinedSet) {
        if (other !== id && confs.has(other)) return false;
      }
    }
    return true;
  };

  const candidates = techniques.filter((t) => {
    if (t.verdict === 'fails-at-model-7') return false;
    if (pillar && t.pillar !== pillar) return false;
    if (horizonRegime && !t.horizon_regimes.includes(horizonRegime)) return false;
    if (proofOnly && !t.has_proof) return false;
    return true;
  });

  const selected = new Set();
  const coveredSymptoms = new Set();
  const coveredAxes = new Set();
  const roles = new Map();
  const hasTargets = reqSymptoms.length > 0 || reqAxes.length > 0;

  while (selected.size < maxTech) {
    const remainingSymptoms = new Set(reqSymptoms.filter((s) => !coveredSymptoms.has(s)));
    const remainingAxes = new Set(reqAxes.filter((a) => !coveredAxes.has(a)));
    if (hasTargets && remainingSymptoms.size === 0 && remainingAxes.size === 0) break;

    let best = null;
    for (const cand of candidates) {
      if (selected.has(cand.id)) continue;
      const closure = getClosure(cand.id);
      const additions = [...closure].filter((id) => !selected.has(id));
      if (selected.size + additions.length > maxTech) continue;

      const combined = new Set([...selected, ...additions]);
      if (!isConflictFree(combined)) continue;

      const newSyms = new Set();
      const newAxes = new Set();
      for (const id of additions) {
        const node = techniquesById.get(id);
        for (const s of node.symptoms) if (remainingSymptoms.has(s)) newSyms.add(s);
        for (const a of node.optimizes) if (remainingAxes.has(a)) newAxes.add(a);
      }

      if (hasTargets && newSyms.size === 0 && newAxes.size === 0) continue;

      let synCount = 0;
      const synSet = synergyAdj.get(cand.id);
      if (synSet) {
        for (const sid of selected) if (synSet.has(sid)) synCount += 1;
      }

      const score =
        newSyms.size * 10 +
        newAxes.size * 5 +
        (VERDICT_WEIGHT[cand.verdict] || 0) +
        (TIER_WEIGHT[cand.evidence_tier] || 0) +
        synCount * 1.5 +
        (cand.has_proof ? 1.0 : 0) -
        (additions.length - 1) * 0.5;

      if (
        !best ||
        score > best.score ||
        (score === best.score && additions.length < best.additions.length) ||
        (score === best.score && additions.length === best.additions.length && cand.id.localeCompare(best.cand.id) < 0)
      ) {
        best = { cand, additions, score, newSyms: [...newSyms].sort(), newAxes: [...newAxes].sort() };
      }
    }

    if (!best) break;

    for (const id of best.additions) {
      selected.add(id);
      const node = techniquesById.get(id);
      for (const s of node.symptoms) if (reqSymptoms.includes(s)) coveredSymptoms.add(s);
      for (const a of node.optimizes) if (reqAxes.includes(a)) coveredAxes.add(a);
      if (!roles.has(id)) {
        roles.set(id, {
          role: id === best.cand.id ? 'primary' : 'prerequisite',
          required_by: id === best.cand.id ? [] : [best.cand.id],
          covers_symptoms: node.symptoms.filter((s) => reqSymptoms.includes(s)).sort(),
          covers_axes: node.optimizes.filter((a) => reqAxes.includes(a)).sort()
        });
      }
    }
  }

  const recommendedIds = [...selected].sort();
  return {
    criteria: {
      symptoms: reqSymptoms,
      pillar: pillar || null,
      horizon_regime: horizonRegime || null,
      optimizes: reqAxes,
      proof_only: proofOnly,
      max_techniques: maxTech
    },
    recommended_ids: recommendedIds,
    recommendations: recommendedIds.map((id) => ({
      ...summarizeTechnique(techniquesById.get(id)),
      ...roles.get(id)
    })),
    covered_symptoms: [...coveredSymptoms].sort(),
    uncovered_symptoms: reqSymptoms.filter((s) => !coveredSymptoms.has(s)),
    covered_axes: [...coveredAxes].sort(),
    uncovered_axes: reqAxes.filter((a) => !coveredAxes.has(a)),
    stack_check: runCheckStack(recommendedIds, techniquesById, edges)
  };
}

function isRelationAcyclic(nodes, edges, relation) {
  const adj = new Map();
  for (const e of edges) {
    if (e.relation !== relation) continue;
    if (!adj.has(e.source)) adj.set(e.source, []);
    adj.get(e.source).push(e.target);
  }
  const color = new Map();
  const dfs = (u) => {
    color.set(u, 1);
    for (const v of adj.get(u) || []) {
      const c = color.get(v) || 0;
      if (c === 1) return false;
      if (c === 0 && !dfs(v)) return false;
    }
    color.set(u, 2);
    return true;
  };
  for (const n of nodes) {
    if ((color.get(n.id) || 0) === 0 && !dfs(n.id)) return false;
  }
  return true;
}

function computeCorpusStats(data) {
  const countBy = (arr, keyFn) => {
    const out = {};
    for (const item of arr) {
      const keys = keyFn(item);
      for (const k of Array.isArray(keys) ? keys : [keys]) {
        if (!k) continue;
        out[k] = (out[k] || 0) + 1;
      }
    }
    return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
  };

  const inDeg = new Map();
  const outDeg = new Map();
  for (const t of data.techniques) {
    inDeg.set(t.id, 0);
    outDeg.set(t.id, 0);
  }
  for (const e of data.edges) {
    outDeg.set(e.source, (outDeg.get(e.source) || 0) + 1);
    inDeg.set(e.target, (inDeg.get(e.target) || 0) + 1);
  }

  const degreeList = data.techniques
    .map((t) => {
      const ind = inDeg.get(t.id) || 0;
      const outd = outDeg.get(t.id) || 0;
      return { id: t.id, title: t.title, pillar: t.pillar, in_degree: ind, out_degree: outd, degree: ind + outd };
    })
    .sort((a, b) => b.degree - a.degree || a.id.localeCompare(b.id));

  const n = data.techniques.length;
  const totalDeg = degreeList.reduce((acc, x) => acc + x.degree, 0);
  const maxDegree = degreeList[0]?.degree || 0;
  const avgDegree = n > 0 ? Number((totalDeg / n).toFixed(2)) : 0;
  const density = n > 1 ? Number((data.edges.length / (n * (n - 1))).toFixed(4)) : 0;

  const techWithProof = data.techniques.filter((t) => t.has_proof).length;
  const recipesWithProof = data.recipes.filter((r) => Boolean(r.proof_cmd)).length;

  return {
    version: data.version,
    counts: {
      techniques: data.techniques.length,
      edges: data.edges.length,
      recipes: data.recipes.length,
      playbooks: data.playbooks.length,
      open_problems: data.open_problems.length,
      labs: data.labs.length,
      sources: (data.sources || []).length
    },
    by_pillar: countBy(data.techniques, (t) => t.pillar),
    by_category: countBy(data.techniques, (t) => t.category),
    by_evidence_tier: countBy(data.techniques, (t) => t.evidence_tier),
    by_verdict: countBy(data.techniques, (t) => t.verdict),
    by_relation: countBy(data.edges, (e) => e.relation),
    by_horizon_regime: countBy(data.techniques, (t) => t.horizon_regimes),
    by_symptom: countBy(data.techniques, (t) => t.symptoms),
    proof_coverage: {
      techniques_with_proof: techWithProof,
      total_techniques: n,
      ratio: n > 0 ? Number((techWithProof / n).toFixed(4)) : 0,
      recipes_with_proof: recipesWithProof,
      total_recipes: data.recipes.length
    },
    graph_metrics: {
      nodes: n,
      edges: data.edges.length,
      avg_degree: avgDegree,
      max_degree: maxDegree,
      density,
      dag_acyclic: {
        requires: isRelationAcyclic(data.techniques, data.edges, 'requires'),
        evolved_from: isRelationAcyclic(data.techniques, data.edges, 'evolved_from')
      },
      top_hubs: degreeList.slice(0, 10)
    }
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
  if (filters.tag) {
    const wanted = String(filters.tag).trim().toLowerCase();
    if (!(t.tags || []).some((tg) => String(tg).toLowerCase() === wanted)) return false;
  }
  if (filters.has_proof === true && !t.has_proof) return false;
  if (filters.has_proof === false && t.has_proof) return false;
  return true;
}

function scoreTechniqueRelevance(t, tokens) {
  if (!tokens || tokens.length === 0) return 0;
  const titleWords = tokenizeQuery(t.title);
  const idWords = tokenizeQuery(`${t.id} ${(t.aliases || []).join(' ')}`);
  const tagWords = tokenizeQuery((t.tags || []).join(' '));
  const summaryWords = tokenizeQuery(t.summary);
  let score = 0;
  for (const tok of tokens) {
    if (titleWords.some((w) => w === tok)) score += 10;
    else if (titleWords.some((w) => w.startsWith(tok))) score += 6;
    if (idWords.some((w) => w === tok)) score += 8;
    else if (idWords.some((w) => w.startsWith(tok))) score += 5;
    if (tagWords.some((w) => w === tok)) score += 5;
    else if (tagWords.some((w) => w.startsWith(tok))) score += 3;
    if (summaryWords.some((w) => w.startsWith(tok))) score += 2;
  }
  if (t.has_proof) score += 0.5;
  return score;
}

function sortAndSliceTechniques(items, filters, tokens) {
  const sortMode = ['id', 'relevance', 'tier'].includes(filters.sort) ? filters.sort : 'id';
  const limit = Math.min(Math.max(Number(filters.limit || 50), 1), 200);
  const offset = Math.max(Number.isFinite(Number(filters.offset)) ? Math.floor(Number(filters.offset)) : 0, 0);

  if (sortMode === 'relevance' && tokens.length > 0) {
    items.sort((a, b) => scoreTechniqueRelevance(b, tokens) - scoreTechniqueRelevance(a, tokens) || a.id.localeCompare(b.id));
  } else if (sortMode === 'tier') {
    items.sort((a, b) => (TIER_RANK[a.evidence_tier] || 9) - (TIER_RANK[b.evidence_tier] || 9) || a.id.localeCompare(b.id));
  } else {
    items.sort((a, b) => a.id.localeCompare(b.id));
  }

  return {
    total: items.length,
    limit,
    offset,
    sort: sortMode,
    results: items.slice(offset, offset + limit).map(summarizeTechnique)
  };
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
  const cachedStats = computeCorpusStats(data);

  return {
    getManifest: () => data.manifest,
    verifySeal: () => verifyManifestSeal(data.manifest),
    getMerkleProof: (kind, id) => {
      const entries = data.manifest?.signed_payload?.entries || [];
      const proof = generateMerkleProof(entries, kind, id);
      if (!proof) return null;
      const seal = data.manifest.seal;
      const verified = verifyMerkleProof(proof.entry, proof.proof, seal.merkle_root);
      return {
        ...proof,
        verified: verified.valid,
        seal: {
          algorithm: seal.algorithm,
          pqc_reserved_alg: seal.pqc_reserved_alg,
          key_id: seal.key_id,
          key_mode: seal.key_mode,
          merkle_root: seal.merkle_root,
          scope_and_non_leakage: seal.scope_and_non_leakage
        }
      };
    },
    getCorpusStats: () => cachedStats,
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
    recommendStack: (options) => runRecommendStack(options, data.techniques, techniquesById, data.edges),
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
  getMerkleProof(kind, id) { return this.api.getMerkleProof(kind, id); }
  getCorpusStats() { return this.api.getCorpusStats(); }
  getGraph() { return this.api.getGraph(); }
  getSources() { return this.api.getSources(); }
  getOpenApi() { return this.api.getOpenApi(); }
  getIndexJsonl() { return this.api.getIndexJsonl(); }
  getLlmsTxt() { return this.api.getLlmsTxt(); }
  getAgentsMd() { return this.api.getAgentsMd(); }
  getTaxonomy() { return this.api.getTaxonomy(); }
  getTechnique(id) { return this.api.getTechnique(id); }
  checkStack(ids) { return this.api.checkStack(ids); }
  recommendStack(options) { return this.api.recommendStack(options); }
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
          t.tags.join(' '),
          (t.aliases || []).join(' ')
        ]
          .join(' ')
          .toLowerCase();
        const words = tokenizeQuery(hay);
        return tokens.every((tok) => words.some((w) => w.startsWith(tok)));
      });
    }

    return sortAndSliceTechniques(items, filters, tokens);
  }

  close() {}
}

export class SqliteStore {
  #techniquesById;
  #edges;

  constructor(sqlitePath, bundle) {
    this.kind = 'sqlite';
    this.db = new DatabaseSync(sqlitePath, { readOnly: true });
    this.bundle = bundle;
    this.api = buildBaseApi(bundle);
    this.#techniquesById = new Map(this.bundle.techniques.map((x) => [x.id, x]));
    this.#edges = this.db
      .prepare('SELECT source_id AS source, relation, target_id AS target FROM edges ORDER BY source_id ASC, relation ASC, target_id ASC')
      .all()
      .map((r) => ({ source: r.source, relation: r.relation, target: r.target }));
  }

  static fromFiles(sqlitePath, bundlePath) {
    const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
    return new SqliteStore(sqlitePath, bundle);
  }

  getManifest() { return this.api.getManifest(); }
  verifySeal() { return this.api.verifySeal(); }
  getMerkleProof(kind, id) { return this.api.getMerkleProof(kind, id); }
  getCorpusStats() { return this.api.getCorpusStats(); }
  getGraph() { return this.api.getGraph(); }
  getSources() { return this.api.getSources(); }
  getOpenApi() { return this.api.getOpenApi(); }
  getIndexJsonl() { return this.api.getIndexJsonl(); }
  getLlmsTxt() { return this.api.getLlmsTxt(); }
  getAgentsMd() { return this.api.getAgentsMd(); }
  getTaxonomy() { return this.api.getTaxonomy(); }
  getTechnique(id) {
    const row = this.db.prepare('SELECT json FROM techniques WHERE id = ?').get(id);
    if (!row) return null;
    const t = JSON.parse(row.json);
    return {
      ...t,
      neighbors: buildLineage(id, this.#techniquesById, this.#edges)
    };
  }
  checkStack(ids) {
    return runCheckStack(ids, this.#techniquesById, this.#edges);
  }
  recommendStack(options) {
    return runRecommendStack(options, this.bundle.techniques, this.#techniquesById, this.#edges);
  }
  traceLineage(id) {
    return buildLineage(id, this.#techniquesById, this.#edges);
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
    const tokens = tokenizeQuery(filters.q);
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
    return sortAndSliceTechniques(items, filters, tokens);
  }

  close() {
    this.db.close();
  }
}
