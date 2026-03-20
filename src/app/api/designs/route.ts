import { NextResponse } from "next/server";
import { readDesigns } from "@/lib/designs";

// GET /api/designs — public: returns enabled designs + categories
export async function GET() {
  try {
    const data = await readDesigns();
    const categories = data.categories.sort((a, b) => a.order - b.order);
    const designs = data.designs
      .filter((d) => d.enabled)
      .sort((a, b) => a.order - b.order);
    return NextResponse.json({ categories, designs });
  } catch {
    return NextResponse.json({ categories: [], designs: [] });
  }
}
