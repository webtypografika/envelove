import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type Params = Promise<{ id: string }>;

// GET /api/admin/orders/items/[id] — get a single order item (admin only, auth via middleware)
export async function GET(_req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;

  const item = await prisma.orderItem.findUnique({
    where: { id },
  });

  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    item: {
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      paperType: item.paperType,
      customText: item.customText,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
    },
  });
}

// PATCH /api/admin/orders/items/[id] — update order item fields
export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const body = await req.json();

  const item = await prisma.orderItem.findUnique({ where: { id } });
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Build update data
  const data: Record<string, unknown> = {};

  if (body.productId !== undefined) data.productId = body.productId;
  if (body.quantity !== undefined) data.quantity = body.quantity;
  if (body.paperType !== undefined) data.paperType = body.paperType;
  if (body.customText !== undefined) data.customText = body.customText;
  if (body.unitPrice !== undefined) data.unitPrice = body.unitPrice;
  if (body.totalPrice !== undefined) data.totalPrice = body.totalPrice;

  const updated = await prisma.orderItem.update({
    where: { id },
    data,
  });

  // Recalculate order totals if price/quantity/product changed
  if (body.productId !== undefined || body.quantity !== undefined || body.unitPrice !== undefined || body.totalPrice !== undefined) {
    const allItems = await prisma.orderItem.findMany({ where: { orderId: item.orderId } });
    const subtotal = allItems.reduce((sum, i) => sum + i.totalPrice, 0);
    const order = await prisma.order.findUnique({ where: { id: item.orderId } });
    if (order) {
      const totalAmount = subtotal + order.shippingCost + order.codFee;
      await prisma.order.update({
        where: { id: item.orderId },
        data: { subtotal, totalAmount },
      });
    }
  }

  return NextResponse.json({ ok: true, item: { id: updated.id } });
}
