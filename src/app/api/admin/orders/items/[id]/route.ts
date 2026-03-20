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
      stampModelId: item.stampModelId,
      canvasJson: item.canvasJson,
      designSvg: item.designSvg,
      printSvg: item.printSvg,
      inkColor: item.inkColor,
      bodyColor: item.bodyColor,
      metalColor: item.metalColor,
      withWood: item.withWood,
      designService: item.designService,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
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

  // Build update data — design fields always allowed
  const data: Record<string, unknown> = {
    designSvg: body.designSvg ?? item.designSvg,
    printSvg: body.printSvg ?? item.printSvg,
    canvasJson: body.canvasJson ?? item.canvasJson,
  };

  // Product change fields (admin only)
  if (body.stampModelId !== undefined) data.stampModelId = body.stampModelId;
  if (body.quantity !== undefined) data.quantity = body.quantity;
  if (body.unitPrice !== undefined) data.unitPrice = body.unitPrice;
  if (body.totalPrice !== undefined) data.totalPrice = body.totalPrice;
  if (body.inkColor !== undefined) data.inkColor = body.inkColor;
  if (body.bodyColor !== undefined) data.bodyColor = body.bodyColor;
  if (body.metalColor !== undefined) data.metalColor = body.metalColor;
  if (body.withWood !== undefined) data.withWood = body.withWood;
  if (body.designService !== undefined) data.designService = body.designService;

  const updated = await prisma.orderItem.update({
    where: { id },
    data,
  });

  // Recalculate order totals if price/quantity/product changed
  if (body.stampModelId !== undefined || body.quantity !== undefined || body.unitPrice !== undefined || body.totalPrice !== undefined) {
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
