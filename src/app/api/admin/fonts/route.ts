import { NextRequest, NextResponse } from "next/server";
import { readFonts, writeFonts, updateFont, deleteFont } from "@/lib/fonts";
import { promises as fs } from "fs";
import path from "path";

// GET /api/admin/fonts — all fonts with full metadata
export async function GET() {
  try {
    const fonts = await readFonts();
    return NextResponse.json(fonts);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// PUT /api/admin/fonts — update a font's settings
// Body: { name: string, updates: Partial<FontEntry> }
export async function PUT(req: NextRequest) {
  try {
    const { name, updates } = await req.json();
    if (!name) return NextResponse.json({ error: "Missing name" }, { status: 400 });
    await updateFont(name, updates);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// PATCH /api/admin/fonts — reorder fonts
// Body: { order: string[] } — array of font names in desired order
export async function PATCH(req: NextRequest) {
  try {
    const { order } = await req.json();
    if (!Array.isArray(order)) return NextResponse.json({ error: "Missing order array" }, { status: 400 });
    const fonts = await readFonts();
    const sorted = order
      .map((name: string) => fonts.find((f) => f.name === name))
      .filter(Boolean) as typeof fonts;
    // Append any fonts not in the order array at the end
    for (const f of fonts) {
      if (!order.includes(f.name)) sorted.push(f);
    }
    await writeFonts(sorted);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// DELETE /api/admin/fonts — delete a custom font
// Body: { name: string }
export async function DELETE(req: NextRequest) {
  try {
    const { name } = await req.json();
    if (!name) return NextResponse.json({ error: "Missing name" }, { status: 400 });

    const filePath = await deleteFont(name);

    // Try to delete the font file from public/fonts/
    if (filePath) {
      const absPath = path.join(process.cwd(), "public", filePath);
      await fs.unlink(absPath).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
