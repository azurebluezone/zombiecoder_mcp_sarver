import { type NextRequest, NextResponse } from "next/server"

const UAS_API_URL = process.env.UAS_API_URL || "http://localhost:8000"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const agentId = searchParams.get("agentId")
    const qs = agentId ? `?agentId=${encodeURIComponent(agentId)}` : ""

    const response = await fetch(`${UAS_API_URL}/mcp/tools${qs}`, {
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": process.env.UAS_API_KEY || "",
      },
      cache: "no-store",
    })

    const text = await response.text().catch(() => "")
    let payload: any = null
    try {
      payload = text ? JSON.parse(text) : null
    } catch {
      payload = text
    }

    if (!response.ok) {
      return NextResponse.json(payload || { success: false, error: "Failed to fetch tools" }, { status: response.status })
    }

    return NextResponse.json(payload)
  } catch (error) {
    console.error("[v0] MCP tools proxy error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
