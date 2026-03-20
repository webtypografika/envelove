import { NextResponse } from "next/server";
import { readFonts } from "@/lib/fonts";
import { AVAILABLE_FONTS } from "@/types/editor";

export interface PublicFontInfo {
  name: string;
  regular: string;
  bold: string | null;
  minFontPt: number;
  maxStretchPct: number;
  defaultWeight: "normal" | "500" | "bold";
}

// GET /api/fonts — public endpoint returning enabled fonts with constraints
export async function GET() {
  try {
    const all = await readFonts();
    const enabled: PublicFontInfo[] = all
      .filter((f) => f.enabled)
      .map((f) => ({
        name: f.name,
        regular: f.regular,
        bold: f.bold,
        minFontPt: f.minFontPt,
        maxStretchPct: f.maxStretchPct,
        defaultWeight: f.defaultWeight || "normal",
      }));
    return NextResponse.json(enabled);
  } catch {
    // Fallback to static list
    return NextResponse.json(
      AVAILABLE_FONTS.map((name) => ({
        name,
        regular: null,
        bold: null,
        minFontPt: 9,
        maxStretchPct: 200,
      }))
    );
  }
}
