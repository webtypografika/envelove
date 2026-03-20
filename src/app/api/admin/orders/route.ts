import { NextRequest, NextResponse } from "next/server";
import { orderDb, customerDb } from "@/lib/db";

// GET /api/admin/orders — list all orders
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 20;

  const where = status ? { status } : undefined;

  const [orders, total] = await Promise.all([
    orderDb.findMany({
      where,
      includeCustomer: true,
      includeItems: true,
      skip: (page - 1) * limit,
      take: limit,
    }),
    orderDb.count(where),
  ]);

  return NextResponse.json({ orders, total, page, pages: Math.ceil(total / limit) });
}

// POST /api/admin/orders — create manual order (admin)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customer: customerData,
      items,
      shippingMethod,
      paymentMethod,
      notes,
    } = body;

    if (!customerData?.email || !customerData?.name) {
      return NextResponse.json({ error: "Απαιτείται email και όνομα πελάτη" }, { status: 400 });
    }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Προσθέστε τουλάχιστον ένα προϊόν" }, { status: 400 });
    }

    // Find or create customer
    let customer = await customerDb.findByEmail(customerData.email);
    if (customer) {
      // Update customer details if provided
      customer = await customerDb.update(customerData.email, {
        name: customerData.name,
        phone: customerData.phone || customer.phone,
        company: customerData.company || customer.company,
        afm: customerData.afm || customer.afm,
        doy: customerData.doy || customer.doy,
        address: customerData.address || customer.address,
        city: customerData.city || customer.city,
        postalCode: customerData.postalCode || customer.postalCode,
      });
    } else {
      customer = await customerDb.create({
        email: customerData.email,
        name: customerData.name,
        phone: customerData.phone,
        company: customerData.company,
        afm: customerData.afm,
        doy: customerData.doy,
        address: customerData.address,
        city: customerData.city,
        postalCode: customerData.postalCode,
      });
    }

    // Calculate totals
    const orderItems = items.map((item: { stampModelId: string; quantity: number; unitPrice: number; inkColor?: string; bodyColor?: string }) => ({
      stampModelId: item.stampModelId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.unitPrice * item.quantity,
      inkColor: item.inkColor || null,
      bodyColor: item.bodyColor || null,
    }));

    const subtotal = orderItems.reduce((sum: number, item: { totalPrice: number }) => sum + item.totalPrice, 0);
    const shippingCost = shippingMethod === "pickup" ? 0 : (body.shippingCost ?? 3.5);
    const totalAmount = subtotal + shippingCost;

    const orderNumber = await orderDb.nextOrderNumber();

    const order = await orderDb.create({
      orderNumber,
      customerId: customer.id,
      status: "processing",
      paymentMethod: paymentMethod || "in_store",
      paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
      shippingMethod: shippingMethod || "courier",
      subtotal,
      shippingCost,
      totalAmount,
      shippingName: customerData.name,
      shippingAddress: customerData.address,
      shippingCity: customerData.city,
      shippingZip: customerData.postalCode,
      shippingPhone: customerData.phone,
      billingName: customerData.company || customerData.name,
      billingAfm: customerData.afm,
      billingDoy: customerData.doy,
      notes: notes || "Χειροκίνητη παραγγελία (admin)",
      items: orderItems,
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Manual order creation error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
