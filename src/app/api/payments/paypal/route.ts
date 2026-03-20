import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { createPayPalOrder } from "@/lib/payments/paypal";

// POST /api/payments/paypal — create PayPal order
export async function POST(req: NextRequest) {
  const { orderId } = await req.json();

  const order = await orderDb.findByIdSimple(orderId);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  try {
    const { id, approvalUrl } = await createPayPalOrder(
      order.orderNumber,
      order.totalAmount,
    );

    // Store PayPal order ID for later capture
    await orderDb.update(orderId, { paymentId: id });

    return NextResponse.json({ approvalUrl });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("PayPal payment error:", msg);
    return NextResponse.json(
      { error: `Αποτυχία PayPal: ${msg}` },
      { status: 500 }
    );
  }
}
