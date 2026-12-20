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
    name: 'search_techniques',
    description: 'Search and facet-filter Model-7 agent harness techniques.',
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
        has_proof: { type: 'boolean' },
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
    description: 'Check a set of technique IDs for conflicts, missing required prerequisites, synergies, and symptom coverage.',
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
    if (prop.type === 'string' && typeof value !== 'string') {
      return `Invalid params for ${toolDef.name}: parameter "${key}" must be a string`;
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
          resources: { subscribe: false, listChanged: false }
        },
        serverInfo: {
          name: 'harness-index',
          version: manifest?.signed_payload?.version || '0.2.0'
        },
        instructions: 'Read-only Model-7 agent harness index. Use search_techniques, check_stack, diagnose_symptom, diff_recipes, and verify_manifest_seal.'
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
