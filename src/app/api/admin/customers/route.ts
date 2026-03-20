import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET /api/admin/customers?q=search — search customers
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const full = req.nextUrl.searchParams.get("full");
  const id = req.nextUrl.searchParams.get("id");

  // Fetch single customer by ID (for pre-filling order form)
  if (id) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        company: true,
        afm: true,
        doy: true,
        address: true,
        city: true,
        postalCode: true,
      },
    });
    return NextResponse.json(customer);
  }

  if (!q || q.length < 2) {
    return NextResponse.json([]);
  }

  const customers = await prisma.customer.findMany({
    where: {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
        { afm: { contains: q } },
        { company: { contains: q, mode: "insensitive" } },
      ],
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      company: true,
      afm: true,
      doy: true,
      address: true,
      city: true,
      postalCode: true,
      ...(full ? { _count: { select: { orders: true } } } : {}),
    },
  });

  return NextResponse.json(customers);
}
