import { MCPServer, text } from 'mcp-use/server'
import { z } from 'zod'

function envBool(key: string, fallback = false): boolean {
  const raw = String(process.env[key] ?? '').trim().toLowerCase()
  if (!raw) return fallback
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on'
}

function normalizeBaseUrl(url: string): string {
  return url.replace(/\/+$/, '')
}

const requireApiKey = envBool('MCP_PROXY_REQUIRE_API_KEY', true)

const uasBaseUrl = normalizeBaseUrl(
  String(process.env.UAS_BASE_URL || 'http://127.0.0.1:8000').trim()
)

const mcpBaseUrl = normalizeBaseUrl(
  String(process.env.MCP_PROXY_BASE_URL || 'http://127.0.0.1:5000').trim()
)

const uasApiKey = String(process.env.UAS_API_KEY || '').trim()

const server = new MCPServer({
  name: 'zombiecoder-mcp-proxy',
  version: '0.1.0',
  description: 'Proxy MCP server that exposes UAS backend agents and APIs as MCP tools',
  baseUrl: mcpBaseUrl,
})

server.app.get('/health', (c: any) => {
  return c.json({ status: 'ok', service: 'mcp-proxy', uasBaseUrl, requireApiKey })
})

async function uasFetch(path: string, init?: RequestInit): Promise<Response> {
  if (requireApiKey && !uasApiKey) {
    throw new Error('UAS_API_KEY is missing but MCP_PROXY_REQUIRE_API_KEY=true')
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers ? Object.fromEntries(new Headers(init.headers).entries()) : {}),
  }

  if (requireApiKey) headers['X-API-Key'] = uasApiKey

  const url = `${uasBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`
  return await fetch(url, {
    ...init,
    headers,
  })
}

server.tool(
  {
    name: 'uas_health',
    description: 'Check UAS backend health',
    schema: z.object({}),
  },
  async () => {
    const res = await uasFetch('/health', { method: 'GET' })
    const body = await res.text()
    return text(body)
  }
)

server.tool(
  {
    name: 'uas_status',
    description: 'Get UAS backend status',
    schema: z.object({}),
  },
  async () => {
    const res = await uasFetch('/status', { method: 'GET' })
    const body = await res.text()
    return text(body)
  }
)

server.tool(
  {
    name: 'uas_agents_list',
    description: 'List all agents from UAS backend',
    schema: z.object({}),
  },
  async () => {
    const res = await uasFetch('/agents', { method: 'GET' })
    const body = await res.text()
    return text(body)
  }
)

server.tool(
  {
    name: 'uas_agent_call',
    description: 'Call a specific agent action on UAS backend',
    schema: z.object({
      agentId: z.number().int().positive(),
      action: z.string().min(1),
      payload: z.unknown().optional(),
    }),
  },
  async ({ agentId, action, payload }) => {
    const res = await uasFetch(`/agents/${agentId}/call`, {
      method: 'POST',
      body: JSON.stringify({ action, payload: payload ?? {} }),
    })

    const body = await res.text()
    return text(body)
  }
)

const port = Number(process.env.PORT || 5000)
await server.listen(port)
console.log(`[mcp-proxy] listening on ${port} (baseUrl=${mcpBaseUrl}) -> proxying to ${uasBaseUrl}`)
