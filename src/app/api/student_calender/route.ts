import { NextResponse } from "next/server"
import fs from "fs/promises"
import path from "path"

export async function GET() {
  try {
    const filePath = path.join(
      process.cwd(),
      "academic_calendar_2026.json"
    )

    const raw = await fs.readFile(filePath, "utf-8")
    const events = JSON.parse(raw)

    if (!Array.isArray(events)) {
      return NextResponse.json(
        { error: "Invalid calendar file format" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      events,
    })
  } catch (err: any) {
    console.error("Calendar read error:", err)
    return NextResponse.json(
      { error: "Failed to load calendar data" },
      { status: 500 }
    )
  }
}
