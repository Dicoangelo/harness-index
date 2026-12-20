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

function usage() {
  return [
    'harness-index CLI',
    'Usage:',
    '  harness-index search [query] [--pillar P1] [--category ...] [--tier T1] [--regime ...] [--symptom ...] [--proof] [--limit N]',
    '  harness-index diagnose <symptom>',
    '  harness-index check-stack <id1,id2,...>',
    '  harness-index lineage <technique-id>',
    '  harness-index diff-recipes <recipe-a> <recipe-b>',
    '  harness-index labs [lab-id]',
    '  harness-index verify-seal [manifest-path] [--artifacts-only]'
  ].join('\n');
}

export function runCli(argv, rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')) {
  const [cmd, ...rest] = argv;
  if (!cmd || cmd === '--help' || cmd === '-h') {
    return { exitCode: 0, output: usage() };
  }
  const { positional, flags } = parseFlags(rest);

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
          has_proof: flags.proof ? true : undefined,
          limit: flags.limit ? Number(flags.limit) : 50
        });
        return { exitCode: 0, output: JSON.stringify(res, null, 2) };
      }
      case 'diagnose': {
        const symptom = positional[0];
        if (!symptom) return { exitCode: 1, output: 'Error: symptom required\n' + usage() };
        return { exitCode: 0, output: JSON.stringify(store.diagnoseSymptom(symptom), null, 2) };
      }
      case 'check-stack': {
        const ids = positional.join(',').split(',').map((s) => s.trim()).filter(Boolean);
        if (ids.length === 0) return { exitCode: 1, output: 'Error: comma-separated technique IDs required\n' + usage() };
        return { exitCode: 0, output: JSON.stringify(store.checkStack(ids), null, 2) };
      }
      case 'lineage': {
        const id = positional[0];
        if (!id) return { exitCode: 1, output: 'Error: technique ID required\n' + usage() };
        const res = store.traceLineage(id);
        if (!res) return { exitCode: 1, output: JSON.stringify({ error: `Technique not found: ${id}` }) };
        return { exitCode: 0, output: JSON.stringify(res, null, 2) };
      }
      case 'diff-recipes': {
        const [a, b] = positional;
        if (!a || !b) return { exitCode: 1, output: 'Error: two recipe IDs required\n' + usage() };
        const res = store.diffRecipes(a, b);
        if (!res) return { exitCode: 1, output: JSON.stringify({ error: `Recipe not found: ${a} or ${b}` }) };
        return { exitCode: 0, output: JSON.stringify(res, null, 2) };
      }
      case 'labs': {
        const id = positional[0];
        if (id) {
          const lab = store.getLab(id);
          if (!lab) return { exitCode: 1, output: JSON.stringify({ error: `Lab not found: ${id}` }) };
          return { exitCode: 0, output: JSON.stringify(lab, null, 2) };
        }
        const labs = store.listLabs();
        return { exitCode: 0, output: JSON.stringify({ count: labs.length, labs }, null, 2) };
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
