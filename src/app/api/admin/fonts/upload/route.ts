import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { addFont, type FontEntry } from "@/lib/fonts";

// POST /api/admin/fonts/upload — upload a new font file
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const fontName = (formData.get("name") as string)?.trim();
    const category = (formData.get("category") as string) || "display";

    if (!file || !fontName) {
      return NextResponse.json(
        { error: "Missing file or font name" },
        { status: 400 }
      );
    }

    // Validate file type
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["ttf", "otf", "woff", "woff2"].includes(ext)) {
      return NextResponse.json(
        { error: "Unsupported file type. Use .ttf, .otf, .woff, or .woff2" },
        { status: 400 }
      );
    }

    // Sanitize filename
    const safeName = fontName
      .replace(/[^a-zA-Z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .toLowerCase();
    const fileName = `${safeName}.${ext}`;
    const publicPath = `/fonts/${fileName}`;
    const absPath = path.join(process.cwd(), "public", "fonts", fileName);

    // Write file to public/fonts/
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(absPath, buffer);

    // Determine format string
    const formatMap: Record<string, string> = {
      ttf: "truetype",
      otf: "opentype",
      woff: "woff",
      woff2: "woff2",
    };

    // Add font entry
    const entry: FontEntry = {
      name: fontName,
      category,
      regular: publicPath,
      medium: null,
      bold: null,
      italic: null,
      variableWeight: null,
      defaultWeight: "normal",
      enabled: true,
      minFontPt: 9,
      maxStretchPct: 200,
      builtIn: false,
    };

    await addFont(entry);

    return NextResponse.json({ ok: true, font: entry });
  } catch (err) {
    console.error("Font upload failed:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
