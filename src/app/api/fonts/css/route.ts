import { NextResponse } from "next/server";
import { generateFontsCss } from "@/lib/fonts";

// GET /api/fonts/css — serve @font-face CSS dynamically from DB
export async function GET() {
  try {
    const css = await generateFontsCss();
    const hasRules = css.includes("@font-face");
    return new NextResponse(css, {
      headers: {
        "Content-Type": "text/css; charset=utf-8",
        "Cache-Control": hasRules
          ? "public, max-age=3600, stale-while-revalidate=86400"
          : "no-store",
      },
    });
  } catch {
    return new NextResponse("/* fonts unavailable */", {
      headers: {
        "Content-Type": "text/css; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
}
