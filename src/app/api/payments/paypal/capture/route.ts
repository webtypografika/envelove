import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { capturePayPalOrder } from "@/lib/payments/paypal";
import { sendOrderStatusUpdate } from "@/lib/email";

// POST /api/payments/paypal/capture — capture PayPal payment after approval
export async function POST(req: NextRequest) {
  const { orderId } = await req.json();

  const order = await orderDb.findById(orderId);

  if (!order || !order.paymentId) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  try {
    const result = await capturePayPalOrder(order.paymentId);

    if (result.success) {
      await orderDb.update(orderId, {
        paymentStatus: "paid",
        status: "processing",
      });

      // Notify customer
      if (order.customer) sendOrderStatusUpdate(
        order.customer.email,
        order.customer.name,
        order.orderNumber,
        "processing",
        undefined,
        { paymentMethod: order.paymentMethod ?? undefined, shippingMethod: order.shippingMethod ?? undefined },
      ).catch((err) => console.error("Status email failed:", err));
    }

    return NextResponse.json({ success: result.success });
  } catch (error) {
    console.error("PayPal capture error:", error);
    return NextResponse.json(
      { error: "Αποτυχία ολοκλήρωσης πληρωμής" },
      { status: 500 }
    );
  }
}
