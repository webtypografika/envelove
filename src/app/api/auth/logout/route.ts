import { NextResponse } from "next/server";
import { clearCustomerSession } from "@/lib/customer-auth";

// POST /api/auth/logout
export async function POST() {
  await clearCustomerSession();
  return NextResponse.json({ ok: true });
}
