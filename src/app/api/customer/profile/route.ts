import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedCustomerFromRequest } from "@/lib/customer-auth";
import { customerDb } from "@/lib/db";

// PUT /api/customer/profile
export async function PUT(req: NextRequest) {
  const customer = await getAuthenticatedCustomerFromRequest(req);
  if (!customer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, phone, company, afm, doy, address, city, postalCode } = body;

  const updated = await customerDb.updateById(customer.id, {
    name: name ?? customer.name,
    phone: phone ?? customer.phone,
    company: company ?? customer.company,
    afm: afm ?? customer.afm,
    doy: doy ?? customer.doy,
    address: address ?? customer.address,
    city: city ?? customer.city,
    postalCode: postalCode ?? customer.postalCode,
  });

  return NextResponse.json({
    ok: true,
    customer: {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      phone: updated.phone,
      company: updated.company,
      afm: updated.afm,
      doy: updated.doy,
      address: updated.address,
      city: updated.city,
      postalCode: updated.postalCode,
    },
  });
}
