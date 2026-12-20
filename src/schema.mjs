import fs from 'node:fs';
import path from 'node:path';
import { parseYaml } from './yaml.mjs';

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const TECHNIQUE_REQUIRED_FIELDS = [
  'id',
  'title',
  'pillar',
  'category',
  'era',
  'evidence_tier',
  'verdict',
  'horizon_regimes',
  'optimizes',
  'symptoms',
  'summary',
  'observations'
];

export const RECIPE_REQUIRED_FIELDS = [
  'id',
  'title',
  'pillar_focus',
  'horizon_regime',
  'evidence_tier',
  'summary',
  'techniques',
  'tradeoffs',
  'observations'
];

export const PLAYBOOK_REQUIRED_FIELDS = [
  'id',
  'title',
  'symptom',
  'severity',
  'summary',
  'signals',
  'triage_steps',
  'mitigations',
  'observations'
];

export const OPEN_PROBLEM_REQUIRED_FIELDS = [
  'id',
  'title',
  'pillar',
  'status',
  'expired_assumption',
  'model7_bottleneck',
  'related_techniques',
  'symptoms',
  'summary',
  'observations'
];

export const LAB_REQUIRED_FIELDS = [
  'id',
  'name',
  'category',
  'focus_pillars',
  'summary',
  'primary_url',
  'signature_artifacts',
  'key_techniques',
  'observations'
];

export const PLAYBOOK_SEVERITIES = ['critical', 'high', 'medium'];
export const OPEN_PROBLEM_STATUSES = ['open', 'partial-mitigation', 'contested'];
export const LAB_CATEGORIES = ['frontier-lab', 'research-org', 'open-source-project', 'standards-body'];

// Built dynamically so source files never hold raw retracted or prohibited tokens.
const BANNED_PATTERNS = [
  { name: 'em-dash', re: /\u2014/g },
  { name: 'en-dash', re: /\u2013/g },
  { name: 'retracted-dq-paper', re: new RegExp('2511' + '\\.15755', 'g') },
  { name: 'retracted-dq-delta-pos', re: new RegExp('\\+12' + '\\.4%', 'g') },
  { name: 'retracted-dq-delta-neg', re: new RegExp('-95' + '\\.4%', 'g') },
  { name: 'employer-token-1', re: new RegExp('\\b' + 'EZ' + 'RA' + '\\b', 'gi') },
  { name: 'employer-token-2', re: new RegExp('\\b' + 'Ade' + 'cco' + '\\b', 'gi') },
  { name: 'raw-gcp-project-id', re: new RegExp('gen-lang-client-\\d+', 'gi') }
];

export function scanHygiene(text, label = 'input') {
  const issues = [];
  if (typeof text !== 'string') return issues;
  for (const rule of BANNED_PATTERNS) {
    rule.re.lastIndex = 0;
    const match = rule.re.exec(text);
    if (match) {
      issues.push(`${label}: prohibited pattern "${rule.name}" detected at offset ${match.index}`);
    }
  }
  return issues;
}

export function isHttpsUrl(value) {
  if (typeof value !== 'string' || !value.startsWith('https://')) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && u.hostname.length > 0;
  } catch {
    return false;
  }
}

export function loadTaxonomy(rootDir) {
  const taxPath = path.join(rootDir, 'taxonomy.yaml');
  const raw = fs.readFileSync(taxPath, 'utf8');
  const data = parseYaml(raw);

  const pillarIds = new Set();
  const pillarById = new Map();
  const categoryToPillar = new Map();
  const categories = [];

  for (const p of data.pillars || []) {
    pillarIds.add(p.id);
    pillarById.set(p.id, p);
    for (const c of p.categories || []) {
      categoryToPillar.set(c.id, p.id);
      categories.push({ ...c, pillar: p.id, pillar_slug: p.slug });
    }
  }

  const evidenceTierIds = new Set((data.evidence_tiers || []).map((t) => t.id));
  const symptomIds = new Set((data.failure_symptoms || []).map((s) => s.id));
  const verdicts = new Set(data.verdicts || []);
  const horizonRegimes = new Set(data.horizon_regimes || []);
  const optimizationAxes = new Set(data.optimization_axes || []);
  const edgeRelations = new Set(data.edge_relations || []);

  return {
    raw: data,
    version: String(data.version || '0.1.0'),
    name: String(data.name || 'harness-index'),
    pillars: data.pillars || [],
    categories,
    evidence_tiers: data.evidence_tiers || [],
    failure_symptoms: data.failure_symptoms || [],
    sets: {
      pillarIds,
      categoryToPillar,
      pillarById,
      evidenceTierIds,
      symptomIds,
      verdicts,
      horizonRegimes,
      optimizationAxes,
      edgeRelations
    }
  };
}
