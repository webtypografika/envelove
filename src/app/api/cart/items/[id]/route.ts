import { NextRequest, NextResponse } from "next/server";
import { cartItemDb } from "@/lib/db";

type Params = Promise<{ id: string }>;

// PATCH /api/cart/items/[id] — update quantity
export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const { quantity } = await req.json();

  if (!quantity || quantity < 1) {
    return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
  }

  const item = await cartItemDb.updateQuantity(id, quantity);

  return NextResponse.json(item);
}

// DELETE /api/cart/items/[id] — remove item
export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;

  await cartItemDb.delete(id);

  return NextResponse.json({ ok: true });
}
