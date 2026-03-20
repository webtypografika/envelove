import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { sendOrderStatusUpdate } from "@/lib/email";

type Params = Promise<{ id: string }>;

// DELETE /api/admin/orders/[id] — delete order
export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  await orderDb.remove(id);
  return NextResponse.json({ ok: true });
}

// GET /api/admin/orders/[id] — get single order
export async function GET(_req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;

  const order = await orderDb.findById(id);

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(order);
}

// PATCH /api/admin/orders/[id] — update order status
export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const body = await req.json();

  const updated = await orderDb.update(id, {
    status: body.status,
    paymentStatus: body.paymentStatus,
    trackingNumber: body.trackingNumber,
    courierVoucher: body.courierVoucher,
    courierService: body.courierService,
    elorusInvoiceId: body.elorusInvoiceId,
  });

  const order = await orderDb.findById(id);

  // Send status update email to customer
  if (body.status && order?.customer) {
    sendOrderStatusUpdate(
      order.customer.email,
      order.customer.name,
      order.orderNumber,
      body.status,
      body.trackingNumber,
      { paymentMethod: order.paymentMethod ?? undefined, shippingMethod: order.shippingMethod ?? undefined },
    ).catch((err) => console.error("Failed to send status email:", err));
  }

  return NextResponse.json(order);
}
