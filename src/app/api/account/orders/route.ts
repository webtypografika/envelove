import { NextRequest, NextResponse } from "next/server";
import { customerDb, orderDb } from "@/lib/db";

// GET /api/account/orders?email=...
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  const customer = await customerDb.findByEmail(email);

  if (!customer) {
    return NextResponse.json({ orders: [] });
  }

  const orders = await orderDb.findMany({
    where: { customerId: customer.id },
    includeItems: true,
  });

  return NextResponse.json({ orders });
}
