import { NextRequest, NextResponse } from "next/server";
import { prisma, customerDb, orderDb } from "@/lib/db";

// WooCommerce API credentials (one-time migration tool)
const WC_URL = "https://www.stamp.gr/wp-json/wc/v3/";
const WC_KEY = "ck_61bef681a8ff8ddd3a9a0460c3816b6220e6235e";
const WC_SECRET = "cs_c7f240787c2ecf406fe26c330a64eea2f9ffcc82";

function wcFetchUrl(endpoint: string, params: Record<string, string> = {}): string {
  const url = new URL(endpoint, WC_URL);
  url.searchParams.set("consumer_key", WC_KEY);
  url.searchParams.set("consumer_secret", WC_SECRET);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  return url.toString();
}

function getMetaValue(
  metaData: Array<{ key: string; value: string }> | undefined,
  key: string
): string | null {
  if (!metaData) return null;
  const entry = metaData.find((m) => m.key === key);
  return entry?.value || null;
}

function mapWcStatus(wcStatus: string): string {
  switch (wcStatus) {
    case "completed":
      return "completed";
    case "processing":
      return "processing";
    case "on-hold":
      return "pending";
    case "cancelled":
      return "cancelled";
    case "refunded":
      return "cancelled";
    case "failed":
      return "cancelled";
    case "pending":
      return "pending";
    default:
      return "pending";
  }
}

async function importCustomers(page: number) {
  const url = wcFetchUrl("customers", {
    per_page: "100",
    page: String(page),
    orderby: "id",
    order: "asc",
  });

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`WC API error: ${res.status} ${res.statusText}`);
  }

  const totalPages = parseInt(res.headers.get("x-wp-totalpages") || "1", 10);
  const total = parseInt(res.headers.get("x-wp-total") || "0", 10);
  const customers = await res.json();

  let imported = 0;

  for (const wc of customers) {
    const email = wc.email?.trim();
    if (!email) continue;

    const data = {
      email,
      name: `${wc.first_name || ""} ${wc.last_name || ""}`.trim() || email,
      phone: wc.billing?.phone || null,
      company: wc.billing?.company || null,
      afm: getMetaValue(wc.meta_data, "billing_vat"),
      doy: getMetaValue(wc.meta_data, "billing_irs"),
      address: wc.billing?.address_1 || null,
      city: wc.billing?.city || null,
      postalCode: wc.billing?.postcode || null,
    };

    const existing = await customerDb.findByEmail(email);
    if (existing) {
      await customerDb.update(email, {
        name: data.name,
        phone: data.phone,
        company: data.company,
        afm: data.afm,
        doy: data.doy,
        address: data.address,
        city: data.city,
        postalCode: data.postalCode,
      });
    } else {
      await customerDb.create(data);
    }
    imported++;
  }

  return { imported, total, page, pages: totalPages };
}

async function importOrders(page: number) {
  const url = wcFetchUrl("orders", {
    per_page: "100",
    page: String(page),
    orderby: "date",
    order: "asc",
  });

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`WC API error: ${res.status} ${res.statusText}`);
  }

  const totalPages = parseInt(res.headers.get("x-wp-totalpages") || "1", 10);
  const total = parseInt(res.headers.get("x-wp-total") || "0", 10);
  const orders = await res.json();

  let imported = 0;

  for (const wc of orders) {
    const orderNumber = `WC-${wc.id}`;

    // Skip if already imported (idempotent)
    const existing = await prisma.order.findUnique({
      where: { orderNumber },
      select: { id: true },
    });
    if (existing) continue;

    // Find or create customer by email
    const email = wc.billing?.email?.trim();
    let customerId: string;

    if (email) {
      let customer = await customerDb.findByEmail(email);
      if (!customer) {
        customer = await customerDb.create({
          email,
          name:
            `${wc.billing?.first_name || ""} ${wc.billing?.last_name || ""}`.trim() ||
            email,
          phone: wc.billing?.phone || null,
          company: wc.billing?.company || null,
          afm: getMetaValue(wc.meta_data, "billing_vat"),
          doy: getMetaValue(wc.meta_data, "billing_irs"),
          address: wc.billing?.address_1 || null,
          city: wc.billing?.city || null,
          postalCode: wc.billing?.postcode || null,
        });
      }
      customerId = customer.id;
    } else {
      // Fallback: use a placeholder customer for orders without email
      const placeholder = "no-email@wc-import.local";
      let customer = await customerDb.findByEmail(placeholder);
      if (!customer) {
        customer = await customerDb.create({
          email: placeholder,
          name: "WooCommerce Import (no email)",
        });
      }
      customerId = customer.id;
    }

    // Calculate subtotal from line items
    const subtotal = (wc.line_items || []).reduce(
      (sum: number, item: { total: string }) => sum + parseFloat(item.total || "0"),
      0
    );

    // Build items array
    const items = (wc.line_items || []).map(
      (item: {
        sku?: string;
        name?: string;
        quantity: number;
        price: string;
        total: string;
      }) => ({
        stampModelId: (item.sku || item.name || "unknown").substring(0, 50),
        quantity: item.quantity || 1,
        unitPrice: parseFloat(item.price || "0"),
        totalPrice: parseFloat(item.total || "0"),
      })
    );

    const billingName =
      wc.billing?.company ||
      `${wc.billing?.first_name || ""} ${wc.billing?.last_name || ""}`.trim() ||
      undefined;

    const shippingName =
      `${wc.shipping?.first_name || ""} ${wc.shipping?.last_name || ""}`.trim() || undefined;

    const created = await orderDb.create({
      orderNumber,
      customerId,
      status: mapWcStatus(wc.status),
      paymentMethod: wc.payment_method || undefined,
      paymentStatus: wc.status === "completed" ? "paid" : "pending",
      totalAmount: parseFloat(wc.total || "0"),
      subtotal,
      shippingCost: parseFloat(wc.shipping_total || "0"),
      shippingName,
      shippingAddress: wc.shipping?.address_1 || undefined,
      shippingCity: wc.shipping?.city || undefined,
      shippingZip: wc.shipping?.postcode || undefined,
      shippingPhone: wc.billing?.phone || undefined,
      billingName,
      billingAfm: getMetaValue(wc.meta_data, "billing_vat") || undefined,
      billingDoy: getMetaValue(wc.meta_data, "billing_irs") || undefined,
      billingAddress: wc.billing?.address_1 || undefined,
      notes: wc.customer_note || undefined,
      items,
    });

    // Preserve original WooCommerce creation date
    if (wc.date_created) {
      await prisma.order.update({
        where: { id: created.id },
        data: { createdAt: new Date(wc.date_created) },
      });
    }

    imported++;
  }

  return { imported, total, page, pages: totalPages };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, page = 1 } = body as { type: string; page?: number };

    if (type === "customers") {
      const result = await importCustomers(page);
      return NextResponse.json(result);
    }

    if (type === "orders") {
      const result = await importOrders(page);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (err) {
    console.error("Import error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
