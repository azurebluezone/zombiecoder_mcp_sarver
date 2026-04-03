"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

type Agent = { id: number; name: string }

type ToolItem = {
  name: string
  category?: string
  description?: string
  isActive?: boolean
  config?: any
  source?: string
}

type Summary = {
  total_calls?: number
  success_calls?: number
  error_calls?: number
  avg_latency_ms?: number
  max_latency_ms?: number
}

type LogRow = {
  id: number
  agent_id: number
  tool_name: string
  success: number | boolean
  latency_ms: number
  error_message?: string | null
  created_at: string
}

export default function McpPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [selectedAgentId, setSelectedAgentId] = useState<string>("")
  const [tools, setTools] = useState<ToolItem[]>([])
  const [logs, setLogs] = useState<LogRow[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [toggling, setToggling] = useState<Record<string, boolean>>({})

  const selectedAgentNumericId = useMemo(() => {
    const n = Number.parseInt(selectedAgentId, 10)
    return Number.isFinite(n) ? n : null
  }, [selectedAgentId])

  const fetchAgents = async () => {
    const res = await fetch("/api/proxy/agents")
    const data = await res.json().catch(() => null)
    const arr = Array.isArray(data?.agents) ? data.agents : []
    setAgents(arr.map((a: any) => ({ id: Number(a.id), name: String(a.name || a.id) })).filter((a: any) => Number.isFinite(a.id)))
  }

  const fetchTools = async (agentId: number) => {
    const res = await fetch(`/api/proxy/mcp/tools?agentId=${agentId}`)
    const data = await res.json().catch(() => null)
    const arr = Array.isArray(data?.tools) ? data.tools : []
    setTools(arr)
  }

  const fetchLogs = async (agentId?: number) => {
    const qs = agentId ? `?agentId=${agentId}&limit=100` : "?limit=100"
    const res = await fetch(`/api/proxy/mcp/logs${qs}`)
    const data = await res.json().catch(() => null)
    setLogs(Array.isArray(data?.logs) ? data.logs : [])
  }

  const fetchSummary = async () => {
    const res = await fetch("/api/proxy/mcp/stats/summary")
    const data = await res.json().catch(() => null)
    setSummary((data?.summary as Summary) || null)
  }

  const refreshAll = async (opts?: { agentId?: number }) => {
    setRefreshing(true)
    setErrorMessage("")
    try {
      await fetchAgents()
      await fetchSummary()
      await fetchLogs(opts?.agentId)
      if (opts?.agentId) {
        await fetchTools(opts.agentId)
      }
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : "Failed to refresh MCP data")
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    ;(async () => {
      try {
        await refreshAll()
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  useEffect(() => {
    if (!selectedAgentNumericId) return
    fetchTools(selectedAgentNumericId).catch(() => null)
    fetchLogs(selectedAgentNumericId).catch(() => null)
  }, [selectedAgentNumericId])

  const handleToggleTool = async (toolName: string, nextActive: boolean) => {
    if (!selectedAgentNumericId) return
    const key = `${selectedAgentNumericId}:${toolName}`
    setToggling((p) => ({ ...p, [key]: true }))
    setErrorMessage("")
    try {
      const res = await fetch(`/api/proxy/mcp/agent-tools/${selectedAgentNumericId}/${encodeURIComponent(toolName)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || data?.success === false) {
        throw new Error(typeof data?.message === "string" ? data.message : `Failed to update tool (HTTP ${res.status})`)
      }
      await fetchTools(selectedAgentNumericId)
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : "Failed to update tool")
    } finally {
      setToggling((p) => ({ ...p, [key]: false }))
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">MCP</h1>
          <p className="mt-2 text-sm text-muted-foreground">Manage agent tools and view tool execution metrics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="bg-transparent" onClick={() => refreshAll({ agentId: selectedAgentNumericId ?? undefined })} disabled={refreshing}>
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {errorMessage ? (
        <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{errorMessage}</div>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center rounded-lg border border-border bg-card p-12">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading MCP…</span>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1 space-y-4">
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="text-sm font-medium">Agent</div>
              <div className="mt-2">
                <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select agent" />
                  </SelectTrigger>
                  <SelectContent>
                    {agents.map((a) => (
                      <SelectItem key={a.id} value={String(a.id)}>
                        {a.name} (#{a.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4">
              <div className="text-sm font-medium">Summary</div>
              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                <div>Total calls: {summary?.total_calls ?? "-"}</div>
                <div>Success: {summary?.success_calls ?? "-"}</div>
                <div>Errors: {summary?.error_calls ?? "-"}</div>
                <div>Avg latency: {summary?.avg_latency_ms ?? "-"}</div>
                <div>Max latency: {summary?.max_latency_ms ?? "-"}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-lg border border-border bg-card">
              <div className="border-b border-border p-4">
                <div className="text-sm font-medium">Tools</div>
              </div>
              <div className="p-4">
                {!selectedAgentNumericId ? (
                  <div className="text-sm text-muted-foreground">Select an agent to manage tools.</div>
                ) : tools.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No tools found for this agent.</div>
                ) : (
                  <div className="space-y-3">
                    {tools.map((t) => {
                      const key = `${selectedAgentNumericId}:${t.name}`
                      const busy = Boolean(toggling[key])
                      return (
                        <div key={t.name} className="flex items-start justify-between gap-4 rounded-md border border-border p-3">
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{t.name}</div>
                            <div className="mt-1 text-xs text-muted-foreground">{t.description || t.category || ""}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            {busy ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : null}
                            <Switch
                              checked={Boolean(t.isActive)}
                              onCheckedChange={(v) => handleToggleTool(t.name, Boolean(v))}
                              disabled={busy}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card">
              <div className="border-b border-border p-4">
                <div className="text-sm font-medium">Recent Tool Calls</div>
              </div>
              <div className="p-4">
                {logs.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No tool execution logs yet.</div>
                ) : (
                  <div className="space-y-2">
                    {logs.slice(0, 50).map((l) => (
                      <div key={l.id} className="flex items-center justify-between gap-3 rounded border border-border px-2 py-1 text-xs">
                        <div className="min-w-0 truncate">
                          <span className="font-mono">#{l.agent_id}</span> {l.tool_name}
                          {l.success ? null : <span className="ml-2 text-destructive">error</span>}
                        </div>
                        <div className="text-muted-foreground whitespace-nowrap">{l.latency_ms} ms</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
