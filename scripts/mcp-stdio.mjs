import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

function env(name, fallback = '') {
  const v = process.env[name];
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}

async function httpJson(url, { method = 'GET', headers = {}, body } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...headers,
    },
    body,
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { _nonJsonBody: text };
  }

  return { ok: res.ok, status: res.status, json };
}

function normalizeInput(args) {
  if (args === undefined || args === null) return '';
  if (typeof args === 'string') return args;
  return JSON.stringify(args);
}

async function main() {
  const baseUrl = env('MCP_BASE_URL', 'http://localhost:8000');
  const apiKey = env('UAS_API_KEY', env('API_KEY', ''));
  const agentIdRaw = env('MCP_AGENT_ID', env('AGENT_ID', ''));
  const agentId = agentIdRaw ? Number(agentIdRaw) : NaN;

  const server = new Server(
    {
      name: 'zombiecoder-mcp-stdio-wrapper',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    const toolsUrl = Number.isFinite(agentId)
      ? `${baseUrl}/mcp/tools?agentId=${agentId}`
      : `${baseUrl}/mcp/tools`;

    const resp = await httpJson(toolsUrl);
    if (!resp.ok) {
      throw new Error(`Failed to fetch tools: HTTP ${resp.status}`);
    }

    const tools = Array.isArray(resp.json?.tools) ? resp.json.tools : [];

    return {
      tools: tools
        .filter((t) => t && typeof t.name === 'string')
        .map((t) => ({
          name: t.name,
          description: typeof t.description === 'string' ? t.description : '',
          inputSchema: t.inputSchema || {
            type: 'object',
            properties: {
              input: { type: 'string' },
            },
          },
        })),
    };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (!Number.isFinite(agentId)) {
      throw new Error('MCP_AGENT_ID (or AGENT_ID) must be set to a numeric agent id for tool execution');
    }

    const toolName = request.params?.name;
    if (!toolName) {
      throw new Error('Tool name missing');
    }

    const args = request.params?.arguments;
    const payload = {
      agentId,
      toolName,
      input: normalizeInput(args?.input ?? args ?? ''),
    };

    const execUrl = `${baseUrl}/mcp/execute`;
    const resp = await httpJson(execUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { 'X-API-Key': apiKey } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      const message = resp.json?.message || resp.json?._nonJsonBody || `HTTP ${resp.status}`;
      throw new Error(`Tool execution failed: ${message}`);
    }

    const output = resp.json?.output;
    const text = typeof output === 'string' ? output : JSON.stringify(output ?? '');

    return {
      content: [{ type: 'text', text }],
    };
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  process.stderr.write(`${msg}\n`);
  process.exit(1);
});
