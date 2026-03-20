import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { invitationModels, categorySlug } from "@/data/stamps";
import { prisma } from "@/lib/db";

// GET /api/admin/products — list all products with overrides applied
export async function GET() {
  const rows = await prisma.productOverride.findMany();
  const overrides: Record<string, Record<string, unknown>> = {};
  for (const row of rows) {
    overrides[row.productId] = JSON.parse(row.data) as Record<string, unknown>;
  }

  const products = invitationModels.map((item) => ({
    ...item,
    ...overrides[item.id],
  }));

  return NextResponse.json({ products });
}

// PUT /api/admin/products — update a product
export async function PUT(req: NextRequest) {
  const { id, ...updates } = await req.json();

  if (!id) {
    return NextResponse.json({ error: "Missing product id" }, { status: 400 });
  }

  const product = invitationModels.find((p) => p.id === id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Get current override or empty
  const existing = await prisma.productOverride.findUnique({ where: { productId: id } });
  const currentData = existing ? JSON.parse(existing.data) as Record<string, unknown> : {};
  const merged = { ...currentData, ...updates };

  await prisma.productOverride.upsert({
    where: { productId: id },
    create: { productId: id, data: JSON.stringify(merged) },
    update: { data: JSON.stringify(merged) },
  });

  // Revalidate affected pages so changes appear instantly
  const catSlug = categorySlug[product.category];
  revalidatePath(`/prosklitria/${catSlug}/${product.slug}`);
  revalidatePath(`/prosklitria/${catSlug}`);
  revalidatePath(`/prosklitria`);

  return NextResponse.json({ product: { ...product, ...merged } });
}
