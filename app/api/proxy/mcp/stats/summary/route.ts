import { type NextRequest, NextResponse } from "next/server"

const UAS_API_URL = process.env.UAS_API_URL || "http://localhost:8000"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const from = searchParams.get("from")
    const to = searchParams.get("to")

    const qs = new URLSearchParams()
    if (from) qs.set("from", from)
    if (to) qs.set("to", to)

    const response = await fetch(`${UAS_API_URL}/mcp/stats/summary${qs.toString() ? `?${qs.toString()}` : ""}`, {
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": process.env.UAS_API_KEY || "",
      },
      cache: "no-store",
    })

    const data = await response.json().catch(() => null)
    if (!response.ok) {
      return NextResponse.json(data || { success: false, error: "Failed to fetch stats" }, { status: response.status })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] MCP stats summary proxy error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
