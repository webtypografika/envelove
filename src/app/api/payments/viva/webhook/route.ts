import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { verifyVivaPayment } from "@/lib/payments/viva";
import { sendOrderConfirmation } from "@/lib/email";

// POST /api/payments/viva/webhook — Viva Wallet webhook callback
export async function POST(req: NextRequest) {
  const body = await req.json();
  const transactionId = body.EventData?.TransactionId;

  if (!transactionId) {
    return NextResponse.json({ error: "Missing transaction ID" }, { status: 400 });
  }

  try {
    const result = await verifyVivaPayment(transactionId);

    if (result.success && result.orderNumber) {
      await orderDb.updateByOrderNumber(result.orderNumber, {
        paymentStatus: "paid",
        status: "processing",
      });

      // Send full order confirmation email
      const order = await orderDb.findByOrderNumber(result.orderNumber);
      if (order?.customer) {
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
        }).catch((err) => console.error("Order confirmation email failed:", err));
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Viva webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

// GET — Viva verification endpoint (required by Viva)
export async function GET() {
  return NextResponse.json({ Key: "DBE477D26039F21136264B6863BB14AF398188A9" });
}
