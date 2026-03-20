import { NextResponse } from "next/server";
import { cartDb } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// GET /api/cart — get or create cart for current session
export async function GET() {
  try {
    const sessionId = await getSessionId();
    const cart = await cartDb.getOrCreate(sessionId);
    return NextResponse.json(cart, {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  } catch (err) {
    console.error("Cart GET error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
