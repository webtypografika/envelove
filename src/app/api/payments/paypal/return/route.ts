import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { capturePayPalOrder } from "@/lib/payments/paypal";
import { sendOrderStatusUpdate } from "@/lib/email";

// GET /api/payments/paypal/return?token=PAYPAL_ORDER_ID — handle PayPal redirect
export async function GET(req: NextRequest) {
  const paypalOrderId = req.nextUrl.searchParams.get("token");

  if (!paypalOrderId) {
    return NextResponse.redirect(new URL("/checkout?error=missing_token", req.url));
  }

  // Find order by PayPal order ID (stored as paymentId)
  const order = await orderDb.findByPaymentId(paypalOrderId);

  if (!order) {
    return NextResponse.redirect(new URL("/checkout?error=order_not_found", req.url));
  }

  // Capture payment
  try {
    const result = await capturePayPalOrder(paypalOrderId);

    if (result.success) {
      await orderDb.update(order.id, {
        paymentStatus: "paid",
        status: "processing",
      });

      // Notify customer
      if (order.customer) {
        sendOrderStatusUpdate(
          order.customer.email,
          order.customer.name,
          order.orderNumber,
          "processing",
          undefined,
          { paymentMethod: order.paymentMethod ?? undefined, shippingMethod: order.shippingMethod ?? undefined },
        ).catch((err) => console.error("Status email failed:", err));
      }
    }
  } catch (err) {
    console.error("PayPal capture error:", err);
  }

  // Redirect to success page with order number
  const successUrl = new URL("/checkout/success", req.url);
  successUrl.searchParams.set("order", order.orderNumber);
  successUrl.searchParams.set("payment", "paypal");
  return NextResponse.redirect(successUrl);
}
