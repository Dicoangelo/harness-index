import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LAB_CATEGORIES,
  LAB_REQUIRED_FIELDS,
  OPEN_PROBLEM_REQUIRED_FIELDS,
  OPEN_PROBLEM_STATUSES,
  PLAYBOOK_REQUIRED_FIELDS,
  PLAYBOOK_SEVERITIES,
  RECIPE_REQUIRED_FIELDS,
  SLUG_RE,
  TECHNIQUE_REQUIRED_FIELDS,
  isHttpsUrl,
  loadTaxonomy,
  scanHygiene
} from './schema.mjs';
import { loadCorpus } from './parser.mjs';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateObservations(observations, label, errors) {
  if (!Array.isArray(observations) || observations.length === 0) {
    errors.push(`${label}: observations must be a non-empty array`);
    return;
  }
  observations.forEach((obs, idx) => {
    const oLabel = `${label}.observations[${idx}]`;
    if (!obs || typeof obs !== 'object' || Array.isArray(obs)) {
      errors.push(`${oLabel}: must be an object`);
      return;
    }
    if (!isNonEmptyString(obs.claim)) errors.push(`${oLabel}.claim: required non-empty string`);
    if (!isNonEmptyString(obs.metric)) errors.push(`${oLabel}.metric: required non-empty string`);
    if (!isHttpsUrl(obs.source_url)) errors.push(`${oLabel}.source_url: must be a valid https:// URL`);
    if (!isNonEmptyString(obs.locator)) errors.push(`${oLabel}.locator: required non-empty string`);
  });
}

function validateEnumArray(arr, allowedSet, label, { allowEmpty = false } = {}, errors) {
  if (!Array.isArray(arr)) {
    errors.push(`${label}: must be an array`);
    return;
  }
  if (!allowEmpty && arr.length === 0) {
    errors.push(`${label}: must be a non-empty array`);
    return;
  }
  const seen = new Set();
  for (const item of arr) {
    if (!allowedSet.has(item)) {
      errors.push(`${label}: invalid value "${item}"`);
    }
    if (seen.has(item)) {
      errors.push(`${label}: duplicate value "${item}"`);
    }
    seen.add(item);
  }
}

export function validateCorpus(rootDir, { minIsolatedCheck = 5 } = {}) {
  const errors = [];
  const warnings = [];
  const taxonomy = loadTaxonomy(rootDir);
  const corpus = loadCorpus(rootDir);

  const taxPath = path.join(rootDir, 'taxonomy.yaml');
  errors.push(...scanHygiene(fs.readFileSync(taxPath, 'utf8'), 'taxonomy.yaml'));

  const techniqueIds = new Set();
  const recipeIds = new Set();
  const labIds = new Set();
  const playbookIds = new Set();
  const openProblemIds = new Set();

  // Pass 1: individual file schema, hygiene, slug & ID uniqueness
  for (const doc of corpus.techniques) {
    const fm = doc.frontmatter;
    errors.push(...scanHygiene(doc.raw, doc.relPath));

    for (const field of TECHNIQUE_REQUIRED_FIELDS) {
      if (!(field in fm)) errors.push(`${doc.relPath}: missing required field "${field}"`);
    }
    if (!isNonEmptyString(fm.id) || !SLUG_RE.test(fm.id)) {
      errors.push(`${doc.relPath}: invalid kebab-case id "${fm.id}"`);
    } else if (fm.id !== doc.fileSlug) {
      errors.push(`${doc.relPath}: frontmatter id "${fm.id}" must match filename "${doc.fileSlug}"`);
    } else if (techniqueIds.has(fm.id)) {
      errors.push(`${doc.relPath}: duplicate technique id "${fm.id}"`);
    } else {
      techniqueIds.add(fm.id);
    }

    if (!isNonEmptyString(fm.title)) errors.push(`${doc.relPath}: title must be non-empty string`);
    if (!isNonEmptyString(fm.summary)) errors.push(`${doc.relPath}: summary must be non-empty string`);
    if (!isNonEmptyString(fm.era)) errors.push(`${doc.relPath}: era must be non-empty string`);

    if (!taxonomy.sets.pillarIds.has(fm.pillar)) {
      errors.push(`${doc.relPath}: invalid pillar "${fm.pillar}"`);
    }
    const expectedPillar = taxonomy.sets.categoryToPillar.get(fm.category);
    if (!expectedPillar) {
      errors.push(`${doc.relPath}: invalid category "${fm.category}"`);
    } else {
      if (fm.pillar !== expectedPillar) {
        errors.push(`${doc.relPath}: category "${fm.category}" belongs to pillar "${expectedPillar}", got "${fm.pillar}"`);
      }
      if (doc.parentDir !== fm.category) {
        errors.push(`${doc.relPath}: directory "${doc.parentDir}" must match category "${fm.category}"`);
      }
    }

    if (!taxonomy.sets.evidenceTierIds.has(fm.evidence_tier)) {
      errors.push(`${doc.relPath}: invalid evidence_tier "${fm.evidence_tier}"`);
    }
    if (!taxonomy.sets.verdicts.has(fm.verdict)) {
      errors.push(`${doc.relPath}: invalid verdict "${fm.verdict}"`);
    }

    validateEnumArray(fm.horizon_regimes, taxonomy.sets.horizonRegimes, `${doc.relPath}.horizon_regimes`, { allowEmpty: false }, errors);
    validateEnumArray(fm.optimizes, taxonomy.sets.optimizationAxes, `${doc.relPath}.optimizes`, { allowEmpty: false }, errors);
    validateEnumArray(fm.symptoms, taxonomy.sets.symptomIds, `${doc.relPath}.symptoms`, { allowEmpty: true }, errors);
    validateObservations(fm.observations, doc.relPath, errors);

    if (fm.proof_url !== undefined && fm.proof_url !== null && !isHttpsUrl(fm.proof_url)) {
      errors.push(`${doc.relPath}.proof_url: must be a valid https:// URL`);
    }
    if (fm.proof_cmd !== undefined && fm.proof_cmd !== null && !isNonEmptyString(fm.proof_cmd)) {
      errors.push(`${doc.relPath}.proof_cmd: must be a non-empty string if provided`);
    }
    if (fm.tags !== undefined && (!Array.isArray(fm.tags) || fm.tags.some((t) => !isNonEmptyString(t)))) {
      errors.push(`${doc.relPath}.tags: must be an array of non-empty strings if provided`);
    }
    if (fm.aliases !== undefined && (!Array.isArray(fm.aliases) || fm.aliases.some((a) => !isNonEmptyString(a)))) {
      errors.push(`${doc.relPath}.aliases: must be an array of non-empty strings if provided`);
    }
    if (doc.body.trim().length < 20) {
      warnings.push(`${doc.relPath}: markdown body is very short`);
    }
  }

  for (const doc of corpus.recipes) {
    const fm = doc.frontmatter;
    errors.push(...scanHygiene(doc.raw, doc.relPath));
    for (const field of RECIPE_REQUIRED_FIELDS) {
      if (!(field in fm)) errors.push(`${doc.relPath}: missing required field "${field}"`);
    }
    if (!isNonEmptyString(fm.id) || !SLUG_RE.test(fm.id) || fm.id !== doc.fileSlug) {
      errors.push(`${doc.relPath}: id "${fm.id}" must be kebab-case matching filename "${doc.fileSlug}"`);
    } else if (recipeIds.has(fm.id)) {
      errors.push(`${doc.relPath}: duplicate recipe id "${fm.id}"`);
    } else {
      recipeIds.add(fm.id);
    }
    validateEnumArray(fm.pillar_focus, taxonomy.sets.pillarIds, `${doc.relPath}.pillar_focus`, { allowEmpty: false }, errors);
    if (!taxonomy.sets.horizonRegimes.has(fm.horizon_regime)) {
      errors.push(`${doc.relPath}: invalid horizon_regime "${fm.horizon_regime}"`);
    }
    if (!taxonomy.sets.evidenceTierIds.has(fm.evidence_tier)) {
      errors.push(`${doc.relPath}: invalid evidence_tier "${fm.evidence_tier}"`);
    }
    if (!Array.isArray(fm.tradeoffs) || fm.tradeoffs.length === 0) {
      errors.push(`${doc.relPath}: tradeoffs must be a non-empty array`);
    }
    if (fm.repo_url !== undefined && fm.repo_url !== null && !isHttpsUrl(fm.repo_url)) {
      errors.push(`${doc.relPath}.repo_url: must be https:// URL`);
    }
    if (fm.avoid_symptoms !== undefined) {
      validateEnumArray(fm.avoid_symptoms, taxonomy.sets.symptomIds, `${doc.relPath}.avoid_symptoms`, { allowEmpty: true }, errors);
    }
    validateObservations(fm.observations, doc.relPath, errors);
  }

  for (const doc of corpus.playbooks) {
    const fm = doc.frontmatter;
    errors.push(...scanHygiene(doc.raw, doc.relPath));
    for (const field of PLAYBOOK_REQUIRED_FIELDS) {
      if (!(field in fm)) errors.push(`${doc.relPath}: missing required field "${field}"`);
    }
    if (!isNonEmptyString(fm.id) || !SLUG_RE.test(fm.id) || fm.id !== doc.fileSlug) {
      errors.push(`${doc.relPath}: id "${fm.id}" must be kebab-case matching filename "${doc.fileSlug}"`);
    } else if (playbookIds.has(fm.id)) {
      errors.push(`${doc.relPath}: duplicate playbook id "${fm.id}"`);
    } else {
      playbookIds.add(fm.id);
    }
    if (!taxonomy.sets.symptomIds.has(fm.symptom)) {
      errors.push(`${doc.relPath}: invalid symptom "${fm.symptom}"`);
    }
    if (!PLAYBOOK_SEVERITIES.includes(fm.severity)) {
      errors.push(`${doc.relPath}: invalid severity "${fm.severity}"`);
    }
    if (!Array.isArray(fm.signals) || fm.signals.length === 0) {
      errors.push(`${doc.relPath}: signals must be a non-empty array`);
    }
    if (!Array.isArray(fm.triage_steps) || fm.triage_steps.length === 0) {
      errors.push(`${doc.relPath}: triage_steps must be a non-empty array`);
    } else {
      fm.triage_steps.forEach((step, idx) => {
        if (!step || typeof step !== 'object' || !isNonEmptyString(step.action) || !isNonEmptyString(step.check)) {
          errors.push(`${doc.relPath}.triage_steps[${idx}]: requires action and check strings`);
        }
      });
    }
    if (fm.horizon_regimes !== undefined) {
      validateEnumArray(fm.horizon_regimes, taxonomy.sets.horizonRegimes, `${doc.relPath}.horizon_regimes`, { allowEmpty: true }, errors);
    }
    validateObservations(fm.observations, doc.relPath, errors);
  }

  for (const doc of corpus.openProblems) {
    const fm = doc.frontmatter;
    errors.push(...scanHygiene(doc.raw, doc.relPath));
    for (const field of OPEN_PROBLEM_REQUIRED_FIELDS) {
      if (!(field in fm)) errors.push(`${doc.relPath}: missing required field "${field}"`);
    }
    if (!isNonEmptyString(fm.id) || !SLUG_RE.test(fm.id) || fm.id !== doc.fileSlug) {
      errors.push(`${doc.relPath}: id "${fm.id}" must be kebab-case matching filename "${doc.fileSlug}"`);
    } else if (openProblemIds.has(fm.id)) {
      errors.push(`${doc.relPath}: duplicate open problem id "${fm.id}"`);
    } else {
      openProblemIds.add(fm.id);
    }
    if (!taxonomy.sets.pillarIds.has(fm.pillar)) {
      errors.push(`${doc.relPath}: invalid pillar "${fm.pillar}"`);
    }
    if (!OPEN_PROBLEM_STATUSES.includes(fm.status)) {
      errors.push(`${doc.relPath}: invalid status "${fm.status}"`);
    }
    if (!isNonEmptyString(fm.expired_assumption)) errors.push(`${doc.relPath}: expired_assumption required`);
    if (!isNonEmptyString(fm.model7_bottleneck)) errors.push(`${doc.relPath}: model7_bottleneck required`);
    validateEnumArray(fm.symptoms, taxonomy.sets.symptomIds, `${doc.relPath}.symptoms`, { allowEmpty: true }, errors);
    if (fm.evidence_tier !== undefined && !taxonomy.sets.evidenceTierIds.has(fm.evidence_tier)) {
      errors.push(`${doc.relPath}: invalid evidence_tier "${fm.evidence_tier}"`);
    }
    validateObservations(fm.observations, doc.relPath, errors);
  }

  for (const doc of corpus.labs) {
    const fm = doc.frontmatter;
    errors.push(...scanHygiene(doc.raw, doc.relPath));
    for (const field of LAB_REQUIRED_FIELDS) {
      if (!(field in fm)) errors.push(`${doc.relPath}: missing required field "${field}"`);
    }
    if (!isNonEmptyString(fm.id) || !SLUG_RE.test(fm.id) || fm.id !== doc.fileSlug) {
      errors.push(`${doc.relPath}: id "${fm.id}" must be kebab-case matching filename "${doc.fileSlug}"`);
    } else if (labIds.has(fm.id)) {
      errors.push(`${doc.relPath}: duplicate lab id "${fm.id}"`);
    } else {
      labIds.add(fm.id);
    }
    if (!LAB_CATEGORIES.includes(fm.category)) {
      errors.push(`${doc.relPath}: invalid lab category "${fm.category}"`);
    }
    if (!isHttpsUrl(fm.primary_url)) errors.push(`${doc.relPath}.primary_url: must be https:// URL`);
    validateEnumArray(fm.focus_pillars, taxonomy.sets.pillarIds, `${doc.relPath}.focus_pillars`, { allowEmpty: false }, errors);
    if (!Array.isArray(fm.signature_artifacts) || fm.signature_artifacts.length === 0) {
      errors.push(`${doc.relPath}: signature_artifacts must be a non-empty array`);
    }
    validateObservations(fm.observations, doc.relPath, errors);
  }

  // Pass 2: cross-references and lite-graph invariants
  const degree = new Map();
  for (const id of techniqueIds) degree.set(id, 0);

  const edgeKeys = new Set();
  const parsedEdges = [];
  for (const doc of corpus.techniques) {
    const fm = doc.frontmatter;
    if (Array.isArray(fm.labs)) {
      for (const labId of fm.labs) {
        if (!labIds.has(labId)) {
          errors.push(`${doc.relPath}.labs: unknown lab id "${labId}"`);
        }
      }
    }
    if (fm.edges && typeof fm.edges === 'object' && !Array.isArray(fm.edges)) {
      for (const [rel, targets] of Object.entries(fm.edges)) {
        if (!taxonomy.sets.edgeRelations.has(rel)) {
          errors.push(`${doc.relPath}.edges: invalid relation "${rel}"`);
          continue;
        }
        if (!Array.isArray(targets)) {
          errors.push(`${doc.relPath}.edges.${rel}: must be an array`);
          continue;
        }
        const seenTargets = new Set();
        for (const target of targets) {
          if (target === fm.id) {
            errors.push(`${doc.relPath}.edges.${rel}: self-edge forbidden on "${fm.id}"`);
            continue;
          }
          if (!techniqueIds.has(target)) {
            errors.push(`${doc.relPath}.edges.${rel}: broken target "${target}"`);
            continue;
          }
          if (seenTargets.has(target)) {
            errors.push(`${doc.relPath}.edges.${rel}: duplicate edge target "${target}"`);
            continue;
          }
          seenTargets.add(target);
          edgeKeys.add(`${fm.id}|${rel}|${target}`);
          parsedEdges.push({ source: fm.id, relation: rel, target });
          degree.set(fm.id, (degree.get(fm.id) || 0) + 1);
          degree.set(target, (degree.get(target) || 0) + 1);
        }
      }
    }
  }

  // Pass 2b: formal DAG cycle checks for directed acyclic relations (requires, evolved_from)
  const checkAcyclic = (relation) => {
    const adj = new Map();
    for (const e of parsedEdges) {
      if (e.relation !== relation) continue;
      if (!adj.has(e.source)) adj.set(e.source, []);
      adj.get(e.source).push(e.target);
    }
    const color = new Map(); // 0=unvisited, 1=visiting, 2=visited
    const stack = [];
    const dfs = (node) => {
      color.set(node, 1);
      stack.push(node);
      for (const next of adj.get(node) || []) {
        const c = color.get(next) || 0;
        if (c === 1) {
          const cycleStart = stack.indexOf(next);
          const cyclePath = [...stack.slice(cycleStart), next].join(' -> ');
          errors.push(`graph: cycle detected in "${relation}" relation: ${cyclePath}`);
        } else if (c === 0) {
          dfs(next);
        }
      }
      stack.pop();
      color.set(node, 2);
    };
    for (const id of techniqueIds) {
      if ((color.get(id) || 0) === 0) dfs(id);
    }
  };
  checkAcyclic('requires');
  checkAcyclic('evolved_from');

  // Pass 2c: contradictory edge pairs (conflicts_with vs requires / synergizes_with on the same unordered pair)
  const conflictPairs = new Set();
  for (const e of parsedEdges) {
    if (e.relation === 'conflicts_with') {
      conflictPairs.add([e.source, e.target].sort().join('|'));
    }
  }
  const reportedContradictions = new Set();
  for (const e of parsedEdges) {
    if (e.relation === 'requires' || e.relation === 'synergizes_with') {
      const pairKey = [e.source, e.target].sort().join('|');
      const errKey = `${e.relation}|${pairKey}`;
      if (conflictPairs.has(pairKey) && !reportedContradictions.has(errKey)) {
        reportedContradictions.add(errKey);
        errors.push(`graph: contradictory "${e.relation}" and "conflicts_with" edges between "${e.source}" and "${e.target}"`);
      }
    }
  }

  if (techniqueIds.size >= minIsolatedCheck) {
    for (const [id, deg] of degree.entries()) {
      if (deg === 0) {
        errors.push(`graph: isolated technique node "${id}" has 0 incident edges (corpus size >= ${minIsolatedCheck})`);
      }
    }
  }

  for (const doc of corpus.recipes) {
    const fm = doc.frontmatter;
    if (!Array.isArray(fm.techniques) || fm.techniques.length === 0) {
      errors.push(`${doc.relPath}: techniques must be a non-empty array`);
    } else {
      const recipeSet = new Set();
      for (const tid of fm.techniques) {
        if (!techniqueIds.has(tid)) {
          errors.push(`${doc.relPath}.techniques: unknown technique id "${tid}"`);
        } else {
          recipeSet.add(tid);
        }
      }
      // Recipe stack cleanliness invariant: zero internal conflicts and zero missing prerequisites
      const seenConflict = new Set();
      for (const e of parsedEdges) {
        if (e.relation === 'conflicts_with' && recipeSet.has(e.source) && recipeSet.has(e.target)) {
          const pk = [e.source, e.target].sort().join('|');
          if (!seenConflict.has(pk)) {
            seenConflict.add(pk);
            errors.push(`${doc.relPath}: recipe stack conflict between "${e.source}" and "${e.target}"`);
          }
        }
        if (e.relation === 'requires' && recipeSet.has(e.source) && !recipeSet.has(e.target)) {
          errors.push(`${doc.relPath}: recipe technique "${e.source}" requires missing prerequisite "${e.target}"`);
        }
      }
    }
    if (fm.lab_id && !labIds.has(fm.lab_id)) {
      errors.push(`${doc.relPath}.lab_id: unknown lab id "${fm.lab_id}"`);
    }
  }

  for (const doc of corpus.playbooks) {
    const fm = doc.frontmatter;
    if (!Array.isArray(fm.mitigations) || fm.mitigations.length === 0) {
      errors.push(`${doc.relPath}: mitigations must be a non-empty array`);
    } else {
      for (const tid of fm.mitigations) {
        if (!techniqueIds.has(tid)) errors.push(`${doc.relPath}.mitigations: unknown technique id "${tid}"`);
      }
    }
  }

  for (const doc of corpus.openProblems) {
    const fm = doc.frontmatter;
    if (!Array.isArray(fm.related_techniques)) {
      errors.push(`${doc.relPath}: related_techniques must be an array`);
    } else {
      for (const tid of fm.related_techniques) {
        if (!techniqueIds.has(tid)) errors.push(`${doc.relPath}.related_techniques: unknown technique id "${tid}"`);
      }
    }
  }

  for (const doc of corpus.labs) {
    const fm = doc.frontmatter;
    if (!Array.isArray(fm.key_techniques)) {
      errors.push(`${doc.relPath}: key_techniques must be an array`);
    } else {
      for (const tid of fm.key_techniques) {
        if (!techniqueIds.has(tid)) errors.push(`${doc.relPath}.key_techniques: unknown technique id "${tid}"`);
      }
    }
    if (Array.isArray(fm.recipes)) {
      for (const rid of fm.recipes) {
        if (!recipeIds.has(rid)) errors.push(`${doc.relPath}.recipes: unknown recipe id "${rid}"`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    counts: {
      techniques: techniqueIds.size,
      edges: edgeKeys.size,
      recipes: recipeIds.size,
      playbooks: playbookIds.size,
      open_problems: openProblemIds.size,
      labs: labIds.size
    },
    taxonomy,
    corpus
  };
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const result = validateCorpus(rootDir);
  if (result.warnings.length > 0) {
    for (const w of result.warnings) console.warn(`WARN: ${w}`);
  }
  if (!result.ok) {
    console.error(`VALIDATION FAILED (${result.errors.length} error(s)):`);
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(
    `CHECK OK: techniques=${result.counts.techniques} edges=${result.counts.edges} recipes=${result.counts.recipes} playbooks=${result.counts.playbooks} open_problems=${result.counts.open_problems} labs=${result.counts.labs}`
  );
}
