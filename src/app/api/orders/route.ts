import { NextRequest, NextResponse } from "next/server";
import { cartDb, cartItemDb, customerDb, orderDb } from "@/lib/db";
import { getSessionId } from "@/lib/session";
import { getShippingSettings, getSetting } from "@/lib/settings";
import { sendOrderConfirmation } from "@/lib/email";

// POST /api/orders — create order from cart
export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const body = await req.json();

  const {
    email, name, phone, company, afm, doy,
    shippingAddress, shippingCity, shippingZip, shippingPhone,
    billingName, billingAfm, billingDoy, billingAddress,
    paymentMethod, notes, needsInvoice,
    shippingMethod = "courier",
  } = body;

  const isPickup = shippingMethod === "pickup";

  // Validate required fields
  if (!email || !name || !phone || !paymentMethod) {
    return NextResponse.json({ error: "Συμπληρώστε τα υποχρεωτικά πεδία" }, { status: 400 });
  }

  // Address required only for courier delivery
  if (!isPickup && (!shippingAddress || !shippingCity || !shippingZip)) {
    return NextResponse.json({ error: "Συμπληρώστε τη διεύθυνση αποστολής" }, { status: 400 });
  }

  // Get cart
  const cart = await cartDb.findBySession(sessionId);

  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ error: "Το καλάθι είναι άδειο" }, { status: 400 });
  }

  // Find or create customer
  let customer = await customerDb.findByEmail(email);
  const customerData = {
    email, name, phone, company, afm, doy,
    ...(isPickup ? {} : { address: shippingAddress, city: shippingCity, postalCode: shippingZip }),
  };
  if (!customer) {
    customer = await customerDb.create(customerData);
  } else {
    const { email: _e, ...updateData } = customerData;
    customer = await customerDb.update(email, updateData);
  }

  // Calculate totals
  const settings = await getShippingSettings();
  const subtotal = cart.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeShipping = settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold;
  const shippingCost = isPickup ? 0 : freeShipping ? 0 : settings.shippingCost;
  const codFee = (!isPickup && paymentMethod === "cod") ? settings.codSurcharge : 0;
  const totalAmount = subtotal + shippingCost + codFee;

  // Generate order number: stamp-NNNNN (sequential, starting from 11105)
  const orderNumber = await orderDb.nextOrderNumber();

  // Determine initial status: online gateway payments start as "awaiting_payment"
  // so the order doesn't appear to the customer until payment is confirmed.
  const isGatewayPayment = paymentMethod === "paypal" || paymentMethod === "vivawallet";
  const initialStatus = isGatewayPayment
    ? "awaiting_payment"
    : (paymentMethod === "cod" || paymentMethod === "in_store")
      ? "processing"
      : "pending"; // bank_transfer

  // Create order
  const order = await orderDb.create({
    orderNumber,
    customerId: customer.id,
    status: initialStatus,
    paymentMethod,
    paymentStatus: "pending",
    shippingMethod,
    subtotal,
    shippingCost,
    codFee,
    totalAmount,
    shippingName: name,
    shippingAddress: isPickup ? "Παραλαβή από κατάστημα" : shippingAddress,
    shippingCity: isPickup ? "Αθήνα" : shippingCity,
    shippingZip: isPickup ? "11525" : shippingZip,
    shippingPhone: shippingPhone || phone,
    billingName: needsInvoice ? (billingName || name) : undefined,
    billingAfm: needsInvoice ? (billingAfm || afm) : undefined,
    billingDoy: needsInvoice ? (billingDoy || doy) : undefined,
    billingAddress: needsInvoice ? (billingAddress || shippingAddress) : undefined,
    notes,
    items: cart.items.map((item) => ({
      stampModelId: item.stampModelId,
      quantity: item.quantity,
      designSvg: item.designSvg,
      printSvg: (item as Record<string, unknown>).printSvg as string | null ?? null,
      canvasJson: (item as Record<string, unknown>).canvasJson as string | null ?? null,
      inkColor: item.inkColor,
      bodyColor: item.bodyColor,
      metalColor: item.metalColor,
      withWood: !!item.withWood,
      designService: !!item.designService,
      unitPrice: item.unitPrice,
      totalPrice: item.unitPrice * item.quantity,
    })),
  });

  // For gateway payments: don't clear cart or send email yet — wait for payment confirmation.
  // The /api/checkout/finalize endpoint handles that after payment succeeds.
  if (!isGatewayPayment) {
    // Clear cart
    await cartItemDb.deleteByCart(cart.id);

    // Send confirmation emails (non-blocking)
    (async () => {
      const bankDetails = paymentMethod === "bank_transfer"
        ? {
            bankName: await getSetting("int_BANK_NAME"),
            bankIban: await getSetting("int_BANK_IBAN"),
            bankBeneficiary: await getSetting("int_BANK_BENEFICIARY"),
          }
        : {};

      await sendOrderConfirmation({
        orderNumber,
        customerName: name,
        customerEmail: email,
        paymentMethod,
        subtotal,
        shippingCost,
        totalAmount,
        shippingAddress: isPickup ? "Παραλαβή από κατάστημα" : shippingAddress,
        shippingCity: isPickup ? "Αθήνα" : shippingCity,
        shippingZip: isPickup ? "11525" : shippingZip,
        ...bankDetails,
        items: order.items.map((item) => ({
          stampModelId: item.stampModelId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          printSvg: item.printSvg,
        })),
      });
    })().catch((err) => console.error("Failed to send order email:", err));
  }

  return NextResponse.json({ order }, { status: 201 });
}
