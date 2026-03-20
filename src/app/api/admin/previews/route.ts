import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST /api/admin/previews — save canvas template JSON for a stamp model
export async function POST(req: NextRequest) {
  try {
    const { stampId, canvasJson } = (await req.json()) as {
      stampId: string;
      canvasJson: string;
    };

    if (!stampId || !canvasJson) {
      return NextResponse.json({ error: "Missing stampId or canvasJson" }, { status: 400 });
    }

    await prisma.canvasTemplate.upsert({
      where: { stampModelId: stampId },
      create: { stampModelId: stampId, canvasJson },
      update: { canvasJson },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Template save error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}

// GET /api/admin/previews?stampId=xxx — get template for a stamp, or list all
export async function GET(req: NextRequest) {
  try {
    const stampId = req.nextUrl.searchParams.get("stampId");

    // Single template
    if (stampId) {
      const row = await prisma.canvasTemplate.findUnique({
        where: { stampModelId: stampId },
      });
      return NextResponse.json({ canvasJson: row?.canvasJson ?? null });
    }

    // List all templates
    const rows = await prisma.canvasTemplate.findMany({
      select: { stampModelId: true },
    });
    const templates = rows.map((r) => r.stampModelId);
    return NextResponse.json({ templates });
  } catch {
    return NextResponse.json({ templates: [] });
  }
}
