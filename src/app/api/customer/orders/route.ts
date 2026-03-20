import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedCustomerFromRequest } from "@/lib/customer-auth";
import { orderDb } from "@/lib/db";

// GET /api/customer/orders
export async function GET(req: NextRequest) {
  const customer = await getAuthenticatedCustomerFromRequest(req);
  if (!customer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allOrders = await orderDb.findMany({
    where: { customerId: customer.id },
    includeItems: true,
  });

  // Hide orders that are still awaiting payment (not yet finalized)
  const orders = allOrders.filter((o) => o.status !== "awaiting_payment");

  return NextResponse.json({ orders });
}
