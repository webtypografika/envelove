import { NextRequest, NextResponse } from "next/server";
import { orderDb } from "@/lib/db";
import { printNexdayVoucher } from "@/lib/couriers/nexday";

type Params = Promise<{ id: string }>;

// GET /api/admin/orders/[id]/voucher?type=a6 — download voucher PDF
export async function GET(req: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const type = (req.nextUrl.searchParams.get("type") || "a6") as "a4" | "a6";

  const order = await orderDb.findById(id);
  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (!order.courierVoucher) {
    return NextResponse.json({ error: "Δεν υπάρχει voucher" }, { status: 400 });
  }

  if (order.courierService !== "nexday") {
    return NextResponse.json({ error: "Μόνο NexDay vouchers υποστηρίζονται" }, { status: 400 });
  }

  try {
    const pdf = await printNexdayVoucher([order.courierVoucher], type);

    return new NextResponse(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="voucher-${order.orderNumber}-${type}.pdf"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
