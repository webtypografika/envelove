// This endpoint was used for stamp CanvasTemplate management and is no longer needed.
// Kept as placeholder to avoid 404 if anything still references it.

import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ templates: [] });
}

export async function POST() {
  return NextResponse.json({ error: "Not implemented" }, { status: 410 });
}
