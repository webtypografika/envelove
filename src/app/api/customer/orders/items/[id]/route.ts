import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedCustomerFromRequest } from "@/lib/customer-auth";
import { prisma } from "@/lib/db";

type Params = Promise<{ id: string }>;

// GET /api/customer/orders/items/[id] — get a single order item (must belong to authenticated customer)
export async function GET(req: NextRequest, { params }: { params: Params }) {
  const customer = await getAuthenticatedCustomerFromRequest(req);
  if (!customer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const item = await prisma.orderItem.findUnique({
    where: { id },
    include: { order: { select: { customerId: true } } },
  });

  if (!item || item.order.customerId !== customer.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    item: {
      id: item.id,
      stampModelId: item.stampModelId,
      canvasJson: item.canvasJson,
      designSvg: item.designSvg,
      inkColor: item.inkColor,
      bodyColor: item.bodyColor,
      metalColor: item.metalColor,
      withWood: item.withWood,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    },
  });
}
