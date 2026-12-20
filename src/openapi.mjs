export function buildOpenApiSpec({ version, baseUrl = 'https://harness-index-beige.vercel.app' }) {
  const jsonContent = (schema) => ({
    'application/json': { schema }
  });

  return {
    openapi: '3.1.0',
    info: {
      title: 'harness-index API',
      version,
      description:
        'Zero-dependency Model-7 agent harness, safety, verification, and provenance index. Provides REST endpoints, typed lite-graph diagnostics, Ed25519 + SHA-256 Merkle seal inspection, and Remote Streamable HTTP MCP at POST /mcp.',
      license: {
        name: 'MIT',
        identifier: 'MIT'
      }
    },
    servers: [
      { url: baseUrl, description: 'Production Vercel Edge / Serverless' },
      { url: 'http://127.0.0.1:4321', description: 'Local Node 22 server' }
    ],
    tags: [
      { name: 'Artifacts', description: 'Signed manifest, JSONL index, lite-graph, and sources' },
      { name: 'Techniques', description: 'Search, inspect, and traverse technique lineage' },
      { name: 'Diagnostics', description: 'Stack compatibility checks and failure symptom triage' },
      { name: 'Ecosystem', description: 'Frontier recipes, playbooks, open problems, and lab dossiers' },
      { name: 'MCP', description: 'Model Context Protocol JSON-RPC 2.0 endpoint' }
    ],
    paths: {
      '/api/v1/manifest.json': {
        get: {
          tags: ['Artifacts'],
          summary: 'Get Ed25519-signed corpus manifest',
          responses: {
            200: {
              description: 'Manifest with signed_payload and Ed25519 + ML-DSA-65-reserved seal',
              content: jsonContent({ type: 'object' })
            }
          }
        }
      },
      '/api/v1/index.jsonl': {
        get: {
          tags: ['Artifacts'],
          summary: 'Stream all corpus entries as newline-delimited JSON',
          responses: {
            200: {
              description: 'JSONL corpus feed',
              content: { 'application/x-ndjson': { schema: { type: 'string' } } }
            }
          }
        }
      },
      '/api/v1/graph.json': {
        get: {
          tags: ['Artifacts'],
          summary: 'Get typed lite-graph nodes and edges',
          responses: {
            200: {
              description: 'Graph JSON with nodes and typed edges (requires, synergizes_with, conflicts_with, evolved_from)',
              content: jsonContent({ type: 'object' })
            }
          }
        }
      },
      '/api/v1/sources.json': {
        get: {
          tags: ['Artifacts'],
          summary: 'Get deduplicated primary-source bibliography',
          responses: {
            200: {
              description: 'Primary source URLs, arXiv IDs, and referencing records',
              content: jsonContent({ type: 'object' })
            }
          }
        }
      },
      '/api/v1/openapi.json': {
        get: {
          tags: ['Artifacts'],
          summary: 'Get this OpenAPI 3.1.0 document',
          responses: {
            200: {
              description: 'OpenAPI 3.1.0 specification',
              content: jsonContent({ type: 'object' })
            }
          }
        }
      },
      '/api/v1/search': {
        get: {
          tags: ['Techniques'],
          summary: 'Search and facet-filter harness techniques',
          parameters: [
            { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Full-text query' },
            { name: 'pillar', in: 'query', schema: { type: 'string' }, description: 'P1..P6' },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'horizon_regime', in: 'query', schema: { type: 'string' } },
            { name: 'evidence_tier', in: 'query', schema: { type: 'string' }, description: 'T1..T5' },
            { name: 'verdict', in: 'query', schema: { type: 'string' } },
            { name: 'symptom', in: 'query', schema: { type: 'string' } },
            { name: 'has_proof', in: 'query', schema: { type: 'boolean' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 50, maximum: 200 } }
          ],
          responses: {
            200: { description: 'Filtered technique results', content: jsonContent({ type: 'object' }) }
          }
        }
      },
      '/api/v1/techniques/{id}': {
        get: {
          tags: ['Techniques'],
          summary: 'Get full technique specification and graph neighbors',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Technique dossier', content: jsonContent({ type: 'object' }) },
            404: { description: 'Technique not found' }
          }
        }
      },
      '/api/v1/check-stack': {
        get: {
          tags: ['Diagnostics'],
          summary: 'Check a technique stack for conflicts, missing prerequisites, and synergies',
          parameters: [
            { name: 'ids', in: 'query', required: true, schema: { type: 'string' }, description: 'Comma-separated technique IDs' }
          ],
          responses: {
            200: { description: 'Stack compatibility report', content: jsonContent({ type: 'object' }) },
            400: { description: 'Missing ids parameter' }
          }
        }
      },
      '/api/v1/diagnose': {
        get: {
          tags: ['Diagnostics'],
          summary: 'Diagnose a Model-7 failure symptom',
          parameters: [
            { name: 'symptom', in: 'query', required: true, schema: { type: 'string' } }
          ],
          responses: {
            200: { description: 'Playbooks, mitigations, and related open problems', content: jsonContent({ type: 'object' }) },
            400: { description: 'Missing symptom parameter' }
          }
        }
      },
      '/api/v1/lineage/{id}': {
        get: {
          tags: ['Techniques'],
          summary: 'Trace directed typed-graph lineage around a technique',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Ancestors, descendants, requirements, synergies, conflicts', content: jsonContent({ type: 'object' }) },
            404: { description: 'Technique not found' }
          }
        }
      },
      '/api/v1/recipes': {
        get: {
          tags: ['Ecosystem'],
          summary: 'List frontier harness stack recipes',
          responses: {
            200: { description: 'Recipe summaries', content: jsonContent({ type: 'object' }) }
          }
        }
      },
      '/api/v1/recipes/{id}': {
        get: {
          tags: ['Ecosystem'],
          summary: 'Get a single harness stack recipe',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Recipe dossier', content: jsonContent({ type: 'object' }) },
            404: { description: 'Recipe not found' }
          }
        }
      },
      '/api/v1/diff-recipes': {
        get: {
          tags: ['Ecosystem'],
          summary: 'Diff two harness stack recipes side by side',
          parameters: [
            { name: 'a', in: 'query', required: true, schema: { type: 'string' } },
            { name: 'b', in: 'query', required: true, schema: { type: 'string' } }
          ],
          responses: {
            200: { description: 'Structured recipe comparison', content: jsonContent({ type: 'object' }) },
            400: { description: 'Missing a or b parameter' },
            404: { description: 'One or both recipes not found' }
          }
        }
      },
      '/api/v1/playbooks': {
        get: {
          tags: ['Ecosystem'],
          summary: 'List failure-mode diagnostic playbooks',
          responses: {
            200: { description: 'Playbooks list', content: jsonContent({ type: 'object' }) }
          }
        }
      },
      '/api/v1/open-problems': {
        get: {
          tags: ['Ecosystem'],
          summary: 'List Model-7 open problems and expired assumptions',
          responses: {
            200: { description: 'Open problems list', content: jsonContent({ type: 'object' }) }
          }
        }
      },
      '/api/v1/labs': {
        get: {
          tags: ['Ecosystem'],
          summary: 'List frontier lab and open-source project dossiers',
          responses: {
            200: { description: 'Lab dossiers list', content: jsonContent({ type: 'object' }) }
          }
        }
      },
      '/api/v1/labs/{id}': {
        get: {
          tags: ['Ecosystem'],
          summary: 'Get a single lab dossier',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Lab dossier', content: jsonContent({ type: 'object' }) },
            404: { description: 'Lab not found' }
          }
        }
      },
      '/mcp': {
        post: {
          tags: ['MCP'],
          summary: 'Remote Streamable HTTP MCP JSON-RPC 2.0 endpoint (14 tools, 3 resources)',
          requestBody: {
            required: true,
            content: jsonContent({
              type: 'object',
              required: ['jsonrpc', 'method'],
              properties: {
                jsonrpc: { type: 'string', const: '2.0' },
                id: { type: ['string', 'number', 'null'] },
                method: { type: 'string' },
                params: { type: 'object' }
              }
            })
          },
          responses: {
            200: { description: 'JSON-RPC 2.0 response', content: jsonContent({ type: 'object' }) }
          }
        }
      }
    }
  };
}
