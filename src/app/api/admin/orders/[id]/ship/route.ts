import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { createAcsShipment } from "@/lib/couriers/acs";
import { createEltaShipment } from "@/lib/couriers/elta";
import { createNexdayShipment } from "@/lib/couriers/nexday";
import { sendOrderStatusUpdate } from "@/lib/email";

type Params = Promise<{ id: string }>;

// POST /api/admin/orders/[id]/ship — create courier shipment
export async function POST(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const { courier } = await req.json(); // "acs", "elta", or "nexday"

  const order = await orderDb.findById(id);

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const shipmentParams = {
    orderNumber: order.orderNumber,
    recipientName: order.shippingName || order.customer?.name || "",
    recipientPhone: order.shippingPhone || order.customer?.phone || "",
    recipientAddress: order.shippingAddress || "",
    recipientCity: order.shippingCity || "",
    recipientZip: order.shippingZip || "",
    isCod: order.paymentMethod === "cod",
    codAmount: order.paymentMethod === "cod" ? order.totalAmount : undefined,
    weight: 0.5,
  };

  try {
    let result: { voucherNumber: string; trackingNumber: string };

    if (courier === "nexday") {
      result = await createNexdayShipment(shipmentParams);
    } else if (courier === "elta") {
      result = await createEltaShipment(shipmentParams);
    } else {
      result = await createAcsShipment(shipmentParams);
    }

    await orderDb.update(id, {
      courierService: courier,
      courierVoucher: result.voucherNumber,
      trackingNumber: result.trackingNumber,
      status: "completed",
    });

    const updated = (await orderDb.findById(id))!;

    // Notify customer
    if (updated.customer) sendOrderStatusUpdate(
      updated.customer.email,
      updated.customer.name,
      updated.orderNumber,
      "completed",
      result.trackingNumber,
      { paymentMethod: updated.paymentMethod ?? undefined, shippingMethod: updated.shippingMethod ?? undefined },
    ).catch((err) => console.error("Ship email error:", err));

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Shipping error:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
