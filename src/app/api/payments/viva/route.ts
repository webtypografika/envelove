import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { createVivaPayment } from "@/lib/payments/viva";

// POST /api/payments/viva — create Viva payment for order
export async function POST(req: NextRequest) {
  const { orderId } = await req.json();

  const order = await orderDb.findById(orderId);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  try {
    const checkoutUrl = await createVivaPayment(
      order.orderNumber,
      order.totalAmount,
      order.customer?.email ?? "",
      order.customer?.name ?? "",
    );

    return NextResponse.json({ checkoutUrl });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Viva payment error:", msg);
    return NextResponse.json(
      { error: msg },
      { status: 500 }
    );
  }
}

