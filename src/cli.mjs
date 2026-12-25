#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MemoryStore, SqliteStore } from './store.mjs';
import { verifyManifestFile } from '../verify.mjs';

function openStore(rootDir) {
  const sqlitePath = path.join(rootDir, 'dist', 'harness-index.sqlite');
  const bundlePath = path.join(rootDir, 'dist', 'bundle.json');
  if (fs.existsSync(sqlitePath) && fs.existsSync(bundlePath)) {
    return SqliteStore.fromFiles(sqlitePath, bundlePath);
  }
  if (fs.existsSync(bundlePath)) {
    return MemoryStore.fromFile(bundlePath);
  }
  throw new Error('dist/bundle.json not found. Run `npm run build` first.');
}

function parseFlags(args) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function formatTable(columns, rows) {
  const widths = columns.map((col) =>
    Math.max(col.label.length, ...rows.map((r) => String(r[col.key] ?? '').length))
  );
  const line = (cells) => cells.map((c, idx) => String(c ?? '').padEnd(widths[idx])).join('  ');
  const header = line(columns.map((c) => c.label));
  const sep = widths.map((w) => '-'.repeat(w)).join('  ');
  const body = rows.map((r) => line(columns.map((c) => r[c.key] ?? '')));
  return [header, sep, ...body].join('\n');
}

function usage() {
  return [
    'harness-index CLI',
    'Usage:',
    '  harness-index search [query] [--pillar P1] [--category ...] [--tier T1] [--regime ...] [--symptom ...] [--tag ...] [--proof] [--sort id|relevance|tier] [--offset N] [--limit N] [--format json|table]',
    '  harness-index get <technique-id>',
    '  harness-index diagnose <symptom>',
    '  harness-index check-stack <id1,id2,...> [--format json|table]',
    '  harness-index recommend [--symptoms s1,s2] [--pillar P1] [--regime ...] [--optimizes a1,a2] [--proof] [--max N] [--format json|table]',
    '  harness-index lineage <technique-id>',
    '  harness-index recipes [recipe-id] [--format json|table]',
    '  harness-index diff-recipes <recipe-a> <recipe-b>',
    '  harness-index playbooks [--symptom ...] [--format json|table]',
    '  harness-index open-problems [--pillar ...] [--format json|table]',
    '  harness-index labs [lab-id] [--format json|table]',
    '  harness-index stats [--format json|table]',
    '  harness-index merkle-proof <kind> <id>',
    '  harness-index verify-seal [manifest-path] [--artifacts-only] [--expected-pubkey <hex|spki>]'
  ].join('\n');
}

export function runCli(argv, rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')) {
  const [cmd, ...rest] = argv;
  if (!cmd || cmd === '--help' || cmd === '-h') {
    return { exitCode: 0, output: usage() };
  }
  const { positional, flags } = parseFlags(rest);
  const asTable = flags.format === 'table';

  if (cmd === 'verify-seal') {
    const manifestPath = positional[0] || path.join(rootDir, 'dist', 'api', 'v1', 'manifest.json');
    const result = verifyManifestFile(manifestPath, {
      artifactsOnly: Boolean(flags['artifacts-only']),
      expectedPubkey: typeof flags['expected-pubkey'] === 'string' ? flags['expected-pubkey'] : null
    });
    return { exitCode: result.valid ? 0 : 1, output: JSON.stringify(result, null, 2) };
  }

  const store = openStore(rootDir);
  try {
    switch (cmd) {
      case 'search': {
        const res = store.searchTechniques({
          q: positional.join(' '),
          pillar: typeof flags.pillar === 'string' ? flags.pillar : '',
          category: typeof flags.category === 'string' ? flags.category : '',
          evidence_tier: typeof flags.tier === 'string' ? flags.tier : '',
          horizon_regime: typeof flags.regime === 'string' ? flags.regime : '',
          verdict: typeof flags.verdict === 'string' ? flags.verdict : '',
          symptom: typeof flags.symptom === 'string' ? flags.symptom : '',
          tag: typeof flags.tag === 'string' ? flags.tag : '',
          sort: typeof flags.sort === 'string' ? flags.sort : 'id',
          offset: flags.offset ? Number(flags.offset) : 0,
          has_proof: flags.proof ? true : undefined,
          limit: flags.limit ? Number(flags.limit) : 50
        });
        if (asTable) {
          const tbl = formatTable(
            [
              { key: 'id', label: 'ID' },
              { key: 'pillar', label: 'PILLAR' },
              { key: 'evidence_tier', label: 'TIER' },
              { key: 'verdict', label: 'VERDICT' },
              { key: 'proof', label: 'PROOF' }
            ],
            res.results.map((r) => ({ ...r, proof: r.has_proof ? 'yes' : 'no' }))
          );
          return { exitCode: 0, output: `${tbl}\n\nShowing ${res.results.length}/${res.total} (sort=${res.sort}, offset=${res.offset})` };
        }
        return { exitCode: 0, output: JSON.stringify(res, null, 2) };
      }
      case 'get': {
        const id = positional[0];
        if (!id) return { exitCode: 1, output: 'Error: technique ID required\n' + usage() };
        const t = store.getTechnique(id);
        if (!t) return { exitCode: 1, output: JSON.stringify({ error: `Technique not found: ${id}` }) };
        return { exitCode: 0, output: JSON.stringify(t, null, 2) };
      }
      case 'diagnose': {
        const symptom = positional[0];
        if (!symptom) return { exitCode: 1, output: 'Error: symptom required\n' + usage() };
        return { exitCode: 0, output: JSON.stringify(store.diagnoseSymptom(symptom), null, 2) };
      }
      case 'check-stack': {
        const ids = positional.join(',').split(',').map((s) => s.trim()).filter(Boolean);
        if (ids.length === 0) return { exitCode: 1, output: 'Error: comma-separated technique IDs required\n' + usage() };
        const res = store.checkStack(ids);
        if (asTable) {
          const summary = [
            `STATUS: ${res.status}`,
            `CHECKED: ${res.checked_ids.join(', ') || 'none'}`,
            `CONFLICTS: ${res.conflicts.length}`,
            `MISSING_PREREQS (direct/transitive): ${res.missing_requirements.length}/${res.transitive_missing_requirements.length}`,
            `AUTO_REPAIRED_STACK: ${res.auto_repaired_stack.join(', ')}`,
            `SYNERGIES: ${res.synergies.length}`
          ].join('\n');
          return { exitCode: 0, output: summary };
        }
        return { exitCode: 0, output: JSON.stringify(res, null, 2) };
      }
      case 'recommend': {
        const symptoms = typeof flags.symptoms === 'string' ? flags.symptoms.split(',').map((s) => s.trim()).filter(Boolean) : [];
        const optimizes = typeof flags.optimizes === 'string' ? flags.optimizes.split(',').map((s) => s.trim()).filter(Boolean) : [];
        const res = store.recommendStack({
          symptoms,
          optimizes,
          pillar: typeof flags.pillar === 'string' ? flags.pillar : '',
          horizon_regime: typeof flags.regime === 'string' ? flags.regime : '',
          proof_only: Boolean(flags.proof),
          max_techniques: flags.max ? Number(flags.max) : 6
        });
        if (asTable) {
          const tbl = formatTable(
            [
              { key: 'id', label: 'ID' },
              { key: 'role', label: 'ROLE' },
              { key: 'pillar', label: 'PILLAR' },
              { key: 'evidence_tier', label: 'TIER' },
              { key: 'verdict', label: 'VERDICT' }
            ],
            res.recommendations
          );
          return { exitCode: 0, output: `${tbl}\n\nStack status: ${res.stack_check.status} | Covered symptoms: ${res.covered_symptoms.join(', ') || 'none'}` };
        }
        return { exitCode: 0, output: JSON.stringify(res, null, 2) };
      }
      case 'lineage': {
        const id = positional[0];
        if (!id) return { exitCode: 1, output: 'Error: technique ID required\n' + usage() };
        const res = store.traceLineage(id);
        if (!res) return { exitCode: 1, output: JSON.stringify({ error: `Technique not found: ${id}` }) };
        return { exitCode: 0, output: JSON.stringify(res, null, 2) };
      }
      case 'recipes': {
        const id = positional[0];
        if (id) {
          const r = store.getRecipe(id);
          if (!r) return { exitCode: 1, output: JSON.stringify({ error: `Recipe not found: ${id}` }) };
          return { exitCode: 0, output: JSON.stringify(r, null, 2) };
        }
        const recipes = store.listRecipes();
        if (asTable) {
          return {
            exitCode: 0,
            output: formatTable(
              [
                { key: 'id', label: 'ID' },
                { key: 'horizon_regime', label: 'REGIME' },
                { key: 'evidence_tier', label: 'TIER' },
                { key: 'tech_count', label: 'TECHS' }
              ],
              recipes.map((r) => ({ ...r, tech_count: r.techniques.length }))
            )
          };
        }
        return { exitCode: 0, output: JSON.stringify({ count: recipes.length, recipes }, null, 2) };
      }
      case 'diff-recipes': {
        const [a, b] = positional;
        if (!a || !b) return { exitCode: 1, output: 'Error: two recipe IDs required\n' + usage() };
        const res = store.diffRecipes(a, b);
        if (!res) return { exitCode: 1, output: JSON.stringify({ error: `Recipe not found: ${a} or ${b}` }) };
        return { exitCode: 0, output: JSON.stringify(res, null, 2) };
      }
      case 'playbooks': {
        let playbooks = store.listPlaybooks();
        if (typeof flags.symptom === 'string') {
          playbooks = playbooks.filter((p) => p.symptom === flags.symptom);
        }
        if (asTable) {
          return {
            exitCode: 0,
            output: formatTable(
              [
                { key: 'id', label: 'ID' },
                { key: 'severity', label: 'SEVERITY' },
                { key: 'symptom', label: 'SYMPTOM' },
                { key: 'mitigations_count', label: 'MITIGATIONS' }
              ],
              playbooks.map((p) => ({ ...p, mitigations_count: p.mitigations.length }))
            )
          };
        }
        return { exitCode: 0, output: JSON.stringify({ count: playbooks.length, playbooks }, null, 2) };
      }
      case 'open-problems': {
        let problems = store.listOpenProblems();
        if (typeof flags.pillar === 'string') {
          problems = problems.filter((o) => o.pillar === flags.pillar);
        }
        if (asTable) {
          return {
            exitCode: 0,
            output: formatTable(
              [
                { key: 'id', label: 'ID' },
                { key: 'pillar', label: 'PILLAR' },
                { key: 'status', label: 'STATUS' },
                { key: 'evidence_tier', label: 'TIER' }
              ],
              problems
            )
          };
        }
        return { exitCode: 0, output: JSON.stringify({ count: problems.length, open_problems: problems }, null, 2) };
      }
      case 'labs': {
        const id = positional[0];
        if (id) {
          const lab = store.getLab(id);
          if (!lab) return { exitCode: 1, output: JSON.stringify({ error: `Lab not found: ${id}` }) };
          return { exitCode: 0, output: JSON.stringify(lab, null, 2) };
        }
        const labs = store.listLabs();
        if (asTable) {
          return {
            exitCode: 0,
            output: formatTable(
              [
                { key: 'id', label: 'ID' },
                { key: 'category', label: 'CATEGORY' },
                { key: 'pillars', label: 'PILLARS' }
              ],
              labs.map((l) => ({ ...l, pillars: l.focus_pillars.join(',') }))
            )
          };
        }
        return { exitCode: 0, output: JSON.stringify({ count: labs.length, labs }, null, 2) };
      }
      case 'stats': {
        const stats = store.getCorpusStats();
        if (asTable) {
          const rows = Object.entries(stats.by_pillar).map(([pillar, count]) => ({ pillar, count }));
          return {
            exitCode: 0,
            output:
              `harness-index v${stats.version} | nodes=${stats.graph_metrics.nodes} edges=${stats.graph_metrics.edges} avg_deg=${stats.graph_metrics.avg_degree} density=${stats.graph_metrics.density}\n` +
              `proof_coverage=${stats.proof_coverage.techniques_with_proof}/${stats.proof_coverage.total_techniques} (${(stats.proof_coverage.ratio * 100).toFixed(1)}%) | dag_acyclic=requires:${stats.graph_metrics.dag_acyclic.requires},evolved_from:${stats.graph_metrics.dag_acyclic.evolved_from}\n\n` +
              formatTable([{ key: 'pillar', label: 'PILLAR' }, { key: 'count', label: 'TECHNIQUES' }], rows)
          };
        }
        return { exitCode: 0, output: JSON.stringify(stats, null, 2) };
      }
      case 'merkle-proof': {
        const [kind, id] = positional;
        if (!kind || !id) {
          return { exitCode: 1, output: 'Error: merkle-proof requires <kind> <id>\n' + usage() };
        }
        const proof = store.getMerkleProof(kind, id);
        if (!proof) return { exitCode: 1, output: JSON.stringify({ error: `Merkle entry not found: ${kind}:${id}` }) };
        return { exitCode: 0, output: JSON.stringify(proof, null, 2) };
      }
      default:
        return { exitCode: 1, output: `Unknown command: ${cmd}\n${usage()}` };
    }
  } finally {
    store.close();
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const { exitCode, output } = runCli(process.argv.slice(2));
  if (exitCode === 0) console.log(output);
  else console.error(output);
  process.exit(exitCode);
}
