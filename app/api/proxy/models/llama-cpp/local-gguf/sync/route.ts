import { type NextRequest, NextResponse } from "next/server"

const UAS_API_URL = process.env.UAS_API_URL || "http://localhost:8000"

export async function POST(request: NextRequest) {
  try {
    const response = await fetch(`${UAS_API_URL}/models/llama-cpp/local-gguf/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": process.env.UAS_API_KEY || "",
      },
      body: await request.text().catch(() => ""),
    })

    const data = await response.json().catch(() => null)
    if (!response.ok) {
      return NextResponse.json(data || { success: false, error: "Failed to sync local gguf models" }, { status: response.status })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Local GGUF sync proxy error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
