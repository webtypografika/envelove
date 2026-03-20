import { NextResponse } from "next/server";
import { getAuthenticatedCustomer } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

// GET /api/auth/me
export async function GET() {
  const customer = await getAuthenticatedCustomer();

  const headers = {
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Pragma": "no-cache",
  };

  if (!customer) {
    return NextResponse.json({ customer: null }, { headers });
  }

  return NextResponse.json({
    customer: {
      id: customer.id,
      email: customer.email,
      name: customer.name,
      phone: customer.phone,
      company: customer.company,
      afm: customer.afm,
      doy: customer.doy,
      address: customer.address,
      city: customer.city,
      postalCode: customer.postalCode,
    },
  }, { headers });
}
