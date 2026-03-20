import { NextRequest, NextResponse } from "next/server";
import { getAllSettings, setSettings } from "@/lib/settings";

// GET /api/admin/settings — get all settings
export async function GET() {
  try {
    const settings = await getAllSettings();
    return NextResponse.json(settings);
  } catch (err) {
    console.error("Failed to load settings:", err);
    return NextResponse.json({});
  }
}

// PUT /api/admin/settings — update settings
export async function PUT(req: NextRequest) {
  try {
    const body: Record<string, string> = await req.json();
    await setSettings(body);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to save settings:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
