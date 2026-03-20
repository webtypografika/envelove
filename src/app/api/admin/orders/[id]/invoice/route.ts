import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { createInvoice } from "@/lib/elorus";

type Params = Promise<{ id: string }>;

// DELETE /api/admin/orders/[id]/invoice — reset invoice ID (for re-testing)
export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  await orderDb.update(id, { elorusInvoiceId: null });
  return NextResponse.json({ ok: true });
}

// POST /api/admin/orders/[id]/invoice — create Elorus invoice for order
export async function POST(_req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;

  const order = await orderDb.findById(id);

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (order.elorusInvoiceId) {
    return NextResponse.json(
      { error: "Ήδη υπάρχει τιμολόγιο", invoiceId: order.elorusInvoiceId },
      { status: 400 }
    );
  }

  console.log("Order items for invoice:", JSON.stringify(order.items.map((i) => ({ stampModelId: i.stampModelId, qty: i.quantity, unitPrice: i.unitPrice }))));
  console.log("Shipping cost:", order.shippingCost);

  if (!order.customer) {
    return NextResponse.json({ error: "Δεν βρέθηκε πελάτης για αυτή την παραγγελία" }, { status: 400 });
  }

  try {
    const result = await createInvoice({
      orderNumber: order.orderNumber,
      customerName: order.customer.name,
      customerEmail: order.customer.email,
      customerPhone: order.customer.phone || undefined,
      customerAfm: order.billingAfm || order.customer.afm || undefined,
      customerDoy: order.billingDoy || order.customer.doy || undefined,
      customerAddress: order.billingAddress || order.shippingAddress || undefined,
      customerCity: order.shippingCity || undefined,
      customerZip: order.shippingZip || undefined,
      customerCompany: order.customer.company || undefined,
      items: order.items.map((item) => ({
        description: item.stampModelId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      shippingCost: order.shippingCost,
      codFee: order.codFee,
    });

    await orderDb.update(id, { elorusInvoiceId: result.invoiceId });

    return NextResponse.json(result);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Elorus invoice error:", msg);
    return NextResponse.json(
      { error: msg },
      { status: 500 }
    );
  }
}
