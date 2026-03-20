import { NextRequest, NextResponse } from "next/server";
import { cartDb, cartItemDb } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// POST /api/cart/items — add item to cart
export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const body = await req.json();

  const { productId, quantity, paperType, customText, designSvg, canvasJson, unitPrice } = body;

  if (!productId || unitPrice == null) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Get or create cart
  const cart = await cartDb.getOrCreate(sessionId);

  // Add item
  await cartItemDb.create({
    cartId: cart.id,
    productId,
    quantity: quantity ?? 1,
    paperType: paperType ?? null,
    customText: customText ?? null,
    designSvg: designSvg ?? null,
    canvasJson: canvasJson ?? null,
    unitPrice,
  });

  // Return updated cart
  const updatedCart = await cartDb.findById(cart.id);

  return NextResponse.json(updatedCart, {
    status: 201,
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
  });
}
