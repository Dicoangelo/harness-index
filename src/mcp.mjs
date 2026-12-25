#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { MemoryStore, SqliteStore } from './store.mjs';

export const MCP_PROTOCOL_VERSION = '2025-03-26';

export const MCP_TOOLS = [
  {
    name: 'get_manifest',
    description: 'Return the signed harness-index manifest including counts, pillars, Merkle root, and Ed25519 seal metadata.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'verify_manifest_seal',
    description: 'Recompute RFC 8785 JCS payload hash, 0x00/0x01 SHA-256 Merkle root, and RFC 8032 Ed25519 signature over the active manifest.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'get_merkle_proof',
    description: 'Generate and verify an O(log N) RFC 6962 SHA-256 Merkle inclusion proof for a single corpus entry (technique, recipe, playbook, open_problem, or lab).',
    inputSchema: {
      type: 'object',
      required: ['kind', 'id'],
      properties: {
        kind: {
          type: 'string',
          enum: ['technique', 'recipe', 'playbook', 'open_problem', 'lab'],
          description: 'Corpus record kind'
        },
        id: { type: 'string', description: 'Record ID' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'get_corpus_stats',
    description: 'Return corpus distributions across pillars, categories, evidence tiers, verdicts, symptoms, proof coverage, and lite-graph DAG/hub metrics.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'search_techniques',
    description: 'Search and facet-filter Model-7 agent harness techniques with deterministic relevance or tier sorting and pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Full-text query' },
        query: { type: 'string', description: 'Alias for q (full-text query)' },
        pillar: { type: 'string', description: 'P1..P6' },
        category: { type: 'string' },
        horizon_regime: { type: 'string' },
        evidence_tier: { type: 'string', description: 'T1..T5' },
        verdict: { type: 'string' },
        symptom: { type: 'string' },
        tag: { type: 'string', description: 'Exact tag match (case-insensitive)' },
        has_proof: { type: 'boolean' },
        sort: { type: 'string', enum: ['id', 'relevance', 'tier'], description: 'Sort order (default: id)' },
        offset: { type: 'integer', minimum: 0 },
        limit: { type: 'integer', minimum: 1, maximum: 200 }
      },
      additionalProperties: false
    }
  },
  {
    name: 'get_technique',
    description: 'Fetch a full technique specification, observations with locators, proof hook, and typed lite-graph neighbors.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'string' } },
      additionalProperties: false
    }
  },
  {
    name: 'check_stack',
    description: 'Check a set of technique IDs for conflicts, direct and transitive missing prerequisites, auto-repaired stack, synergies, and recommended additions.',
    inputSchema: {
      type: 'object',
      required: ['ids'],
      properties: {
        ids: { type: 'array', items: { type: 'string' }, minItems: 1 }
      },
      additionalProperties: false
    }
  },
  {
    name: 'recommend_stack',
    description: 'Compute a conflict-free, prerequisite-closed harness stack for target failure symptoms, pillar, horizon regime, or optimization axes.',
    inputSchema: {
      type: 'object',
      properties: {
        symptoms: { type: 'array', items: { type: 'string' }, description: 'Target failure symptoms to mitigate' },
        pillar: { type: 'string', description: 'Optional primary pillar filter (P1..P6)' },
        horizon_regime: { type: 'string', description: 'Optional horizon regime filter' },
        optimizes: { type: 'array', items: { type: 'string' }, description: 'Target optimization axes' },
        proof_only: { type: 'boolean', description: 'Require executable proof hooks on primary picks' },
        max_techniques: { type: 'integer', minimum: 1, maximum: 15, description: 'Maximum techniques in returned stack (default 6)' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'trace_lineage',
    description: 'Trace directed evolved_from ancestors/descendants, requires, required_by, synergies, and conflicts around a technique.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'string' } },
      additionalProperties: false
    }
  },
  {
    name: 'diagnose_symptom',
    description: 'Map a Model-7 failure symptom to diagnostic playbooks, mitigation techniques, open problems, and avoiding recipes.',
    inputSchema: {
      type: 'object',
      required: ['symptom'],
      properties: { symptom: { type: 'string' } },
      additionalProperties: false
    }
  },
  {
    name: 'list_recipes',
    description: 'List frontier harness stack recipes.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'get_recipe',
    description: 'Fetch a single harness stack recipe by ID.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'string' } },
      additionalProperties: false
    }
  },
  {
    name: 'diff_recipes',
    description: 'Compare two harness stack recipes side by side including shared techniques, unique techniques, tradeoffs, and stack checks.',
    inputSchema: {
      type: 'object',
      required: ['a', 'b'],
      properties: {
        a: { type: 'string' },
        b: { type: 'string' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'list_playbooks',
    description: 'List all failure-mode diagnostic playbooks.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'list_open_problems',
    description: 'List Model-7 open problems and expired assumptions.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'list_labs',
    description: 'List frontier lab, research organization, open-source project, and standards body dossiers.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'get_lab',
    description: 'Fetch a single lab dossier by ID.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'string' } },
      additionalProperties: false
    }
  }
];

export const MCP_RESOURCES = [
  {
    uri: 'harness://manifest',
    name: 'Signed Corpus Manifest',
    description: 'Ed25519 + SHA-256 RFC 6962 Merkle-sealed harness-index manifest JSON.',
    mimeType: 'application/json'
  },
  {
    uri: 'harness://agents-playbook',
    name: 'Agent Playbook (AGENTS.md)',
    description: 'Operational guidance, tool inventory, and citation discipline for AI agents.',
    mimeType: 'text/markdown'
  },
  {
    uri: 'harness://lite-graph',
    name: 'Typed Lite-Graph',
    description: 'All technique nodes and typed edges (requires, synergizes_with, conflicts_with, evolved_from).',
    mimeType: 'application/json'
  },
  {
    uri: 'harness://taxonomy',
    name: 'Locked Corpus Taxonomy',
    description: 'Authoritative pillars, categories, evidence tiers, verdicts, horizon regimes, optimization axes, symptoms, and edge relations.',
    mimeType: 'application/json'
  }
];

export const MCP_PROMPTS = [
  {
    name: 'audit_harness_stack',
    description: 'Audit a proposed set of technique IDs for lite-graph conflicts, transitive missing prerequisites, and Ed25519/Merkle provenance.',
    arguments: [
      { name: 'ids', description: 'Comma-separated technique IDs to audit', required: true }
    ]
  },
  {
    name: 'triage_model7_failure',
    description: 'Diagnose a Model-7 failure symptom into playbooks, concrete mitigations, and a conflict-free recommended stack.',
    arguments: [
      { name: 'symptom', description: 'Model-7 failure symptom ID (e.g. silent-livelock)', required: true }
    ]
  },
  {
    name: 'design_frontier_harness',
    description: 'Design a minimal, conflict-free frontier harness stack tailored to a horizon regime and target optimization axes.',
    arguments: [
      { name: 'horizon_regime', description: 'Target horizon regime (e.g. multi-day-autonomous)', required: true },
      { name: 'symptoms', description: 'Optional comma-separated failure symptoms to defend against', required: false },
      { name: 'optimizes', description: 'Optional comma-separated optimization axes', required: false }
    ]
  }
];

function toolResult(data, isError = false) {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2)
      }
    ],
    ...(isError ? { isError: true } : {})
  };
}

const TOOL_BY_NAME = new Map(MCP_TOOLS.map((tool) => [tool.name, tool]));

function validateToolArguments(toolDef, args) {
  if (args === null || typeof args !== 'object' || Array.isArray(args)) {
    return `Invalid params for ${toolDef.name}: arguments must be an object`;
  }
  const schema = toolDef.inputSchema || {};
  const properties = schema.properties || {};
  if (schema.additionalProperties === false) {
    const unknown = Object.keys(args).filter((key) => !Object.prototype.hasOwnProperty.call(properties, key));
    if (unknown.length > 0) {
      return `Invalid params for ${toolDef.name}: unexpected parameter(s): ${unknown.join(', ')}`;
    }
  }
  for (const reqKey of schema.required || []) {
    if (!Object.prototype.hasOwnProperty.call(args, reqKey) || args[reqKey] === undefined || args[reqKey] === null) {
      return `Invalid params for ${toolDef.name}: missing required parameter "${reqKey}"`;
    }
  }
  for (const [key, value] of Object.entries(args)) {
    if (value === undefined) continue;
    const prop = properties[key];
    if (!prop) continue;
    if (prop.type === 'string') {
      if (typeof value !== 'string') {
        return `Invalid params for ${toolDef.name}: parameter "${key}" must be a string`;
      }
      if (Array.isArray(prop.enum) && !prop.enum.includes(value)) {
        return `Invalid params for ${toolDef.name}: parameter "${key}" must be one of ${prop.enum.join(', ')}`;
      }
    }
    if (prop.type === 'boolean' && typeof value !== 'boolean') {
      return `Invalid params for ${toolDef.name}: parameter "${key}" must be a boolean`;
    }
    if (prop.type === 'integer') {
      if (!Number.isInteger(value)) {
        return `Invalid params for ${toolDef.name}: parameter "${key}" must be an integer`;
      }
      if (typeof prop.minimum === 'number' && value < prop.minimum) {
        return `Invalid params for ${toolDef.name}: parameter "${key}" must be >= ${prop.minimum}`;
      }
      if (typeof prop.maximum === 'number' && value > prop.maximum) {
        return `Invalid params for ${toolDef.name}: parameter "${key}" must be <= ${prop.maximum}`;
      }
    }
    if (prop.type === 'array') {
      if (!Array.isArray(value)) {
        return `Invalid params for ${toolDef.name}: parameter "${key}" must be an array`;
      }
      if (typeof prop.minItems === 'number' && value.length < prop.minItems) {
        return `Invalid params for ${toolDef.name}: parameter "${key}" must contain at least ${prop.minItems} item(s)`;
      }
      if (prop.items?.type === 'string' && value.some((item) => typeof item !== 'string')) {
        return `Invalid params for ${toolDef.name}: parameter "${key}" items must be strings`;
      }
    }
  }
  return null;
}

function callTool(store, name, args = {}) {
  switch (name) {
    case 'get_manifest':
      return toolResult(store.getManifest());
    case 'verify_manifest_seal':
      return toolResult(store.verifySeal());
    case 'get_merkle_proof': {
      const proof = store.getMerkleProof(args.kind, args.id);
      return proof ? toolResult(proof) : toolResult({ error: `Merkle entry not found: ${args.kind}:${args.id}` }, true);
    }
    case 'get_corpus_stats':
      return toolResult(store.getCorpusStats());
    case 'search_techniques': {
      const { query, ...rest } = args;
      const mergedQ = rest.q || query;
      const searchFilters = mergedQ ? { ...rest, q: mergedQ } : rest;
      return toolResult(store.searchTechniques(searchFilters));
    }
    case 'get_technique': {
      if (!args.id) return toolResult({ error: 'Missing required argument: id' }, true);
      const t = store.getTechnique(args.id);
      return t ? toolResult(t) : toolResult({ error: `Technique not found: ${args.id}` }, true);
    }
    case 'check_stack': {
      if (!Array.isArray(args.ids) || args.ids.length === 0) {
        return toolResult({ error: 'ids must be a non-empty array of strings' }, true);
      }
      return toolResult(store.checkStack(args.ids));
    }
    case 'recommend_stack':
      return toolResult(store.recommendStack(args));
    case 'trace_lineage': {
      if (!args.id) return toolResult({ error: 'Missing required argument: id' }, true);
      const lineage = store.traceLineage(args.id);
      return lineage ? toolResult(lineage) : toolResult({ error: `Technique not found: ${args.id}` }, true);
    }
    case 'diagnose_symptom': {
      if (!args.symptom) return toolResult({ error: 'Missing required argument: symptom' }, true);
      return toolResult(store.diagnoseSymptom(args.symptom));
    }
    case 'list_recipes':
      return toolResult({ count: store.listRecipes().length, recipes: store.listRecipes() });
    case 'get_recipe': {
      if (!args.id) return toolResult({ error: 'Missing required argument: id' }, true);
      const r = store.getRecipe(args.id);
      return r ? toolResult(r) : toolResult({ error: `Recipe not found: ${args.id}` }, true);
    }
    case 'diff_recipes': {
      if (!args.a || !args.b) return toolResult({ error: 'Missing required arguments: a, b' }, true);
      const diff = store.diffRecipes(args.a, args.b);
      return diff ? toolResult(diff) : toolResult({ error: `Recipe not found: ${args.a} or ${args.b}` }, true);
    }
    case 'list_playbooks': {
      const list = store.listPlaybooks();
      return toolResult({ count: list.length, playbooks: list });
    }
    case 'list_open_problems': {
      const list = store.listOpenProblems();
      return toolResult({ count: list.length, open_problems: list });
    }
    case 'list_labs': {
      const list = store.listLabs();
      return toolResult({ count: list.length, labs: list });
    }
    case 'get_lab': {
      if (!args.id) return toolResult({ error: 'Missing required argument: id' }, true);
      const l = store.getLab(args.id);
      return l ? toolResult(l) : toolResult({ error: `Lab not found: ${args.id}` }, true);
    }
    default:
      return null;
  }
}

function readResource(store, uri) {
  if (uri === 'harness://manifest') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(store.getManifest(), null, 2)
        }
      ]
    };
  }
  if (uri === 'harness://agents-playbook') {
    return {
      contents: [
        {
          uri,
          mimeType: 'text/markdown',
          text: store.getAgentsMd()
        }
      ]
    };
  }
  if (uri === 'harness://lite-graph') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(store.getGraph(), null, 2)
        }
      ]
    };
  }
  if (uri === 'harness://taxonomy') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(store.getTaxonomy(), null, 2)
        }
      ]
    };
  }
  return null;
}

const PROMPT_BY_NAME = new Map(MCP_PROMPTS.map((p) => [p.name, p]));

function getPrompt(store, name, args = {}) {
  const def = PROMPT_BY_NAME.get(name);
  if (!def) return null;
  if (args === null || typeof args !== 'object' || Array.isArray(args)) {
    return { error: `Invalid arguments for prompt ${name}: expected object` };
  }
  for (const arg of def.arguments || []) {
    if (arg.required && (!args[arg.name] || typeof args[arg.name] !== 'string' || !args[arg.name].trim())) {
      return { error: `Missing required prompt argument "${arg.name}"` };
    }
  }

  if (name === 'audit_harness_stack') {
    const ids = args.ids.split(',').map((s) => s.trim()).filter(Boolean);
    const check = store.checkStack(ids);
    return {
      description: def.description,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: [
              `Audit the proposed Model-7 agent harness stack: ${ids.join(', ')}.`,
              '1. Inspect conflicts, direct missing prerequisites, transitive missing prerequisites, and repair blockers from the live stack check below.',
              '2. Call get_technique and get_merkle_proof for any technique whose executable proof_cmd or citations need verification.',
              '3. Cite source_url and locator verbatim for every empirical claim, and note scope_and_non_leakage.proves_byte_commitment_only.',
              '',
              'Live check_stack snapshot:',
              JSON.stringify(check, null, 2)
            ].join('\n')
          }
        }
      ]
    };
  }

  if (name === 'triage_model7_failure') {
    const symptom = args.symptom.trim();
    const diag = store.diagnoseSymptom(symptom);
    const rec = store.recommendStack({ symptoms: [symptom], max_techniques: 6 });
    return {
      description: def.description,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: [
              `Triage the Model-7 failure symptom "${symptom}".`,
              '1. Summarize observable signals and ordered triage steps from matching playbooks.',
              '2. Present the conflict-free recommended stack with its verified prerequisites and proof hooks.',
              '3. Flag any open problems where mitigation remains partial.',
              '',
              `Playbooks matched: ${diag.playbook_count} | Mitigation techniques: ${diag.mitigation_technique_count} | Open problems: ${diag.open_problem_count}`,
              '',
              'Recommended minimal clean stack:',
              JSON.stringify(rec, null, 2)
            ].join('\n')
          }
        }
      ]
    };
  }

  if (name === 'design_frontier_harness') {
    const regime = args.horizon_regime.trim();
    const symptoms = typeof args.symptoms === 'string' ? args.symptoms.split(',').map((s) => s.trim()).filter(Boolean) : [];
    const optimizes = typeof args.optimizes === 'string' ? args.optimizes.split(',').map((s) => s.trim()).filter(Boolean) : [];
    const rec = store.recommendStack({ horizon_regime: regime, symptoms, optimizes, max_techniques: 8 });
    return {
      description: def.description,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: [
              `Design a Model-7 frontier agent harness for horizon_regime="${regime}"` +
                (symptoms.length ? `, defending against symptoms=[${symptoms.join(', ')}]` : '') +
                (optimizes.length ? `, optimizing axes=[${optimizes.join(', ')}]` : '') +
                '.',
              '1. Start from the prerequisite-closed, conflict-free candidate stack below.',
              '2. Compare it against the closest existing recipe via list_recipes and diff_recipes.',
              '3. Output concrete integration order, proof_cmd verification commands, and primary-source citations.',
              '',
              'Candidate stack:',
              JSON.stringify(rec, null, 2)
            ].join('\n')
          }
        }
      ]
    };
  }

  return null;
}

export function handleMcpRequest(store, message) {
  if (!message || typeof message !== 'object' || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return {
      jsonrpc: '2.0',
      id: message?.id ?? null,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' }
    };
  }

  const { id, method, params = {} } = message;
  const isNotification = id === undefined;

  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return null;
  }

  if (method === 'initialize') {
    const manifest = store.getManifest();
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false }
        },
        serverInfo: {
          name: 'harness-index',
          version: manifest?.signed_payload?.version || '0.4.0'
        },
        instructions: 'Read-only Model-7 agent harness index. Use search_techniques, check_stack, recommend_stack, diagnose_symptom, diff_recipes, get_merkle_proof, get_corpus_stats, and verify_manifest_seal.'
      }
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const toolDef = TOOL_BY_NAME.get(toolName);
    if (!toolDef) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Unknown tool: ${toolName}` }
      };
    }
    const toolArgs = params?.arguments === undefined ? {} : params.arguments;
    const validationError = validateToolArguments(toolDef, toolArgs);
    if (validationError) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: validationError }
      };
    }
    const out = callTool(store, toolName, toolArgs);
    return { jsonrpc: '2.0', id, result: out };
  }

  if (method === 'resources/list') {
    return { jsonrpc: '2.0', id, result: { resources: MCP_RESOURCES } };
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    const out = readResource(store, uri);
    if (out === null) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32002, message: `Resource not found: ${uri}` }
      };
    }
    return { jsonrpc: '2.0', id, result: out };
  }

  if (method === 'prompts/list') {
    return { jsonrpc: '2.0', id, result: { prompts: MCP_PROMPTS } };
  }

  if (method === 'prompts/get') {
    const promptName = params?.name;
    const out = getPrompt(store, promptName, params?.arguments || {});
    if (out === null) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Unknown prompt: ${promptName}` }
      };
    }
    if (out.error) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: out.error }
      };
    }
    return { jsonrpc: '2.0', id, result: out };
  }

  if (isNotification) return null;

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` }
  };
}

function runStdio() {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const sqlitePath = path.join(rootDir, 'dist', 'harness-index.sqlite');
  const bundlePath = path.join(rootDir, 'dist', 'bundle.json');
  const store = fs.existsSync(sqlitePath)
    ? SqliteStore.fromFiles(sqlitePath, bundlePath)
    : MemoryStore.fromFile(bundlePath);

  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`
      );
      return;
    }
    if (Array.isArray(parsed)) {
      const responses = parsed.map((m) => handleMcpRequest(store, m)).filter(Boolean);
      if (responses.length > 0) process.stdout.write(`${JSON.stringify(responses)}\n`);
    } else {
      const res = handleMcpRequest(store, parsed);
      if (res) process.stdout.write(`${JSON.stringify(res)}\n`);
    }
  });
  rl.on('close', () => {
    store.close();
  });
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  runStdio();
}
