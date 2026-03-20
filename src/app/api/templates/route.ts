import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { readFonts } from "@/lib/fonts";

// GET /api/templates?stampId=xxx — public endpoint for canvas templates
// GET /api/templates?list=1 — list all available templates
export async function GET(req: NextRequest) {
  // List mode: return all available template IDs
  if (req.nextUrl.searchParams.get("list")) {
    try {
      const rows = await prisma.canvasTemplate.findMany({
        select: { stampModelId: true },
      });
      const templates = rows.map((r) => r.stampModelId);
      return NextResponse.json({ templates });
    } catch {
      return NextResponse.json({ templates: [] });
    }
  }

  const stampId = req.nextUrl.searchParams.get("stampId");
  if (!stampId) {
    return NextResponse.json({ canvasJson: null });
  }

  // Sanitize stampId
  const safe = stampId.replace(/[^a-zA-Z0-9_-]/g, "");

  try {
    const row = await prisma.canvasTemplate.findUnique({
      where: { stampModelId: safe },
    });

    if (!row) {
      return NextResponse.json({ canvasJson: null });
    }

    const template = JSON.parse(row.canvasJson);

    // Validate fonts: replace disabled/missing fonts with first enabled font
    const allFonts = await readFonts();
    const enabledFonts = allFonts.filter((f) => f.enabled);

    if (enabledFonts.length > 0 && Array.isArray(template.objects)) {
      const enabledNames = new Set(enabledFonts.map((f) => f.name));
      const defaultFont = enabledFonts[0];

      for (const obj of template.objects) {
        if (obj.type === "IText" || obj.type === "Text" || obj.type === "Textbox") {
          if (!enabledNames.has(obj.fontFamily)) {
            obj.fontFamily = defaultFont.name;
            obj.fontWeight = defaultFont.defaultWeight === "bold"
              ? "bold"
              : defaultFont.defaultWeight === "500"
                ? "500"
                : "normal";
          } else {
            // Font exists — apply its defaultWeight if object is still at default
            const fontConfig = enabledFonts.find((f) => f.name === obj.fontFamily);
            if (fontConfig?.defaultWeight && fontConfig.defaultWeight !== "normal") {
              if (obj.fontWeight === "normal" || !obj.fontWeight) {
                obj.fontWeight = fontConfig.defaultWeight;
              }
            }
          }
        }
      }
    }

    return NextResponse.json({ canvasJson: JSON.stringify(template) });
  } catch {
    return NextResponse.json({ canvasJson: null });
  }
}
