import { NextRequest, NextResponse } from "next/server";
import { cartDb, cartItemDb, orderDb } from "@/lib/db";
import { getSessionId } from "@/lib/session";
import { capturePayPalOrder } from "@/lib/payments/paypal";
import { sendOrderConfirmation } from "@/lib/email";

// POST /api/checkout/finalize — complete order after gateway payment
export async function POST(req: NextRequest) {
  const { orderId } = await req.json();

  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const order = await orderDb.findById(orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // If order is already finalized (processing/completed), just clear the cart.
  // The confirmation email was already sent by the webhook or the original order creation.
  if (order.status === "processing" || order.status === "completed") {
    await clearCart();
    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      status: order.status,
    });
  }

  // Order must be in awaiting_payment status
  if (order.status !== "awaiting_payment") {
    return NextResponse.json({
      error: "Order is not awaiting payment",
      status: order.status,
    }, { status: 400 });
  }

  // Handle PayPal: capture the payment
  if (order.paymentMethod === "paypal") {
    if (!order.paymentId) {
      return NextResponse.json({ error: "PayPal order ID missing" }, { status: 400 });
    }

    try {
      const result = await capturePayPalOrder(order.paymentId);
      if (!result.success) {
        return NextResponse.json({ error: "PayPal capture failed" }, { status: 402 });
      }
    } catch (error) {
      console.error("PayPal capture error:", error);
      return NextResponse.json({ error: "PayPal capture failed" }, { status: 500 });
    }

    // Update order status
    await orderDb.update(orderId, {
      paymentStatus: "paid",
      status: "processing",
    });
  }

  // Handle Viva Wallet: webhook should have already updated the order
  if (order.paymentMethod === "vivawallet") {
    if (order.paymentStatus !== "paid") {
      // Webhook hasn't fired yet — tell frontend to retry
      return NextResponse.json({
        success: false,
        pending: true,
        message: "Payment verification in progress",
      });
    }
    // Webhook already set paymentStatus to "paid" and status to "processing"
  }

  // Clear cart
  await clearCart();

  // Send confirmation email (non-blocking)
  if (order.customer) {
    sendOrderConfirmation({
      orderNumber: order.orderNumber,
      customerName: order.customer.name,
      customerEmail: order.customer.email,
      paymentMethod: order.paymentMethod ?? "",
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      totalAmount: order.totalAmount,
      shippingAddress: order.shippingAddress ?? "",
      shippingCity: order.shippingCity ?? "",
      shippingZip: order.shippingZip ?? "",
      items: order.items.map((item) => ({
        stampModelId: item.stampModelId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        printSvg: item.printSvg,
      })),
    }).catch((err) => console.error("Failed to send order email:", err));
  }

  return NextResponse.json({
    success: true,
    orderNumber: order.orderNumber,
    status: "processing",
  });
}

async function clearCart() {
  try {
    const sessionId = await getSessionId();
    const cart = await cartDb.findBySession(sessionId);
    if (cart) {
      await cartItemDb.deleteByCart(cart.id);
    }
  } catch (err) {
    console.error("Failed to clear cart:", err);
  }
}
