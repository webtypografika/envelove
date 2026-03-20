import { prisma } from "@/lib/db";
import { invitationModels } from "./stamps";
import type { InvitationModel } from "@/types/stamp";

export async function getProducts(): Promise<InvitationModel[]> {
  let overrides: Record<string, Partial<InvitationModel>> = {};
  try {
    const rows = await prisma.productOverride.findMany();
    for (const row of rows) {
      overrides[row.productId] = JSON.parse(row.data) as Partial<InvitationModel>;
    }
  } catch {
    // No overrides yet
  }

  return invitationModels.map((item) => ({
    ...item,
    ...overrides[item.id],
  }));
}

export async function getProduct(
  slug: string,
  category?: string
): Promise<InvitationModel | undefined> {
  const products = await getProducts();
  return products.find(
    (p) => p.slug === slug && (!category || p.category === category)
  );
}
