import { prisma } from "@/lib/db";
import { stampModels } from "./stamps";
import type { StampModel } from "@/types/stamp";

export async function getProducts(): Promise<StampModel[]> {
  let overrides: Record<string, Partial<StampModel>> = {};
  try {
    const rows = await prisma.productOverride.findMany();
    for (const row of rows) {
      overrides[row.stampModelId] = JSON.parse(row.data) as Partial<StampModel>;
    }
  } catch {
    // No overrides yet
  }

  return stampModels.map((stamp) => ({
    ...stamp,
    ...overrides[stamp.id],
  }));
}

export async function getProduct(
  slug: string,
  category?: string
): Promise<StampModel | undefined> {
  const products = await getProducts();
  return products.find(
    (p) => p.slug === slug && (!category || p.category === category)
  );
}
