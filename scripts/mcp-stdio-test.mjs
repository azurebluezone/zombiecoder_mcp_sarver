import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

function env(name, fallback = '') {
  const v = process.env[name];
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}

function loadEnv() {
  const root = process.cwd();
  const candidates = [path.join(root, '.env.local'), path.join(root, '.env'), path.join(root, 'server', '.env')];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        dotenv.config({ path: p, override: false });
      }
    } catch {
    }
  }
}

async function detectAgentId() {
  const baseUrl = env('MCP_BASE_URL', env('UAS_API_URL', 'http://localhost:8000'));
  const apiKey = env('UAS_API_KEY', env('API_KEY', ''));
  const url = `${baseUrl.replace(/\/+$/, '')}/agents`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      ...(apiKey ? { 'X-API-Key': apiKey } : {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Failed to auto-detect agent id via ${url} (HTTP ${res.status}): ${text.slice(0, 200)}`);
  }

  const data = await res.json().catch(() => null);
  const agents = Array.isArray(data?.agents) ? data.agents : Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
  const first = agents.find((a) => a && (typeof a.id === 'number' || (typeof a.id === 'string' && a.id.trim())));
  const id = first ? Number.parseInt(String(first.id), 10) : NaN;
  if (!Number.isFinite(id)) {
    throw new Error('No agents returned from backend to auto-detect MCP_AGENT_ID');
  }
  return String(id);
}

async function main() {
  loadEnv();

  if (!process.env.MCP_AGENT_ID && process.env.AGENT_ID) {
    process.env.MCP_AGENT_ID = process.env.AGENT_ID;
  }

  let agentId = env('MCP_AGENT_ID', '');
  if (!agentId) {
    agentId = await detectAgentId();
    process.env.MCP_AGENT_ID = agentId;
  }

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['scripts/mcp-stdio.mjs'],
    env: {
      ...process.env,
      MCP_AGENT_ID: agentId,
      MCP_BASE_URL: env('MCP_BASE_URL', 'http://localhost:8000'),
      UAS_API_KEY: env('UAS_API_KEY', ''),
    },
  });

  const client = new Client({ name: 'mcp-stdio-test', version: '1.0.0' }, { capabilities: {} });
  await client.connect(transport);

  const toolsResp = await client.listTools();
  const toolNames = (toolsResp?.tools || []).map((t) => t.name);

  const prefer = ['calculator', 'datetime', 'web_search', 'task_planning'];
  const toolToCall = prefer.find((n) => toolNames.includes(n)) || toolNames[0];

  if (!toolToCall) {
    throw new Error('No tools returned from MCP stdio server');
  }

  let callArgs = { input: 'ping' };
  if (toolToCall === 'calculator') callArgs = { input: '2+2' };

  const callResp = await client.callTool({ name: toolToCall, arguments: callArgs });

  process.stdout.write(
    JSON.stringify(
      {
        success: true,
        toolsCount: toolNames.length,
        calledTool: toolToCall,
        firstTools: toolNames.slice(0, 10),
        responsePreview: Array.isArray(callResp?.content) ? callResp.content.slice(0, 1) : callResp,
      },
      null,
      2,
    ) + '\n',
  );

  await client.close();
}

main().catch((err) => {
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  process.stderr.write(msg + '\n');
  process.exit(1);
});
