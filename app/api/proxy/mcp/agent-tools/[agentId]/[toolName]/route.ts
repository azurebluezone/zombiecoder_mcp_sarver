import { type NextRequest, NextResponse } from "next/server"

const UAS_API_URL = process.env.UAS_API_URL || "http://localhost:8000"

export async function PUT(request: NextRequest, context: { params: Promise<{ agentId: string; toolName: string }> }) {
  try {
    const { agentId, toolName } = await context.params

    const response = await fetch(`${UAS_API_URL}/mcp/agent-tools/${encodeURIComponent(agentId)}/${encodeURIComponent(toolName)}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": process.env.UAS_API_KEY || "",
      },
      body: await request.text().catch(() => ""),
    })

    const data = await response.json().catch(() => null)
    if (!response.ok) {
      return NextResponse.json(data || { success: false, error: "Failed to update tool" }, { status: response.status })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] MCP agent-tools proxy error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
