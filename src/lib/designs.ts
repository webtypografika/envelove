import { prisma } from "@/lib/db";

export interface DesignCategory {
  id: string;
  label: string;
  order: number;
}

export interface DesignEntry {
  id: string;
  name: string;
  category: string;
  src: string;
  enabled: boolean;
  order: number;
}

export interface DesignsData {
  categories: DesignCategory[];
  designs: DesignEntry[];
}

export async function readDesigns(): Promise<DesignsData> {
  const [categories, designs] = await Promise.all([
    prisma.designCategory.findMany({ orderBy: { order: "asc" } }),
    prisma.design.findMany({ orderBy: { order: "asc" } }),
  ]);
  return { categories, designs };
}

export async function writeDesigns(data: DesignsData): Promise<void> {
  // Sync categories: upsert all, delete removed ones
  const catIds = data.categories.map((c) => c.id);
  await prisma.designCategory.deleteMany({ where: { id: { notIn: catIds } } });
  for (const cat of data.categories) {
    await prisma.designCategory.upsert({
      where: { id: cat.id },
      create: { id: cat.id, label: cat.label, order: cat.order },
      update: { label: cat.label, order: cat.order },
    });
  }

  // Sync designs: upsert all, delete removed ones
  const designIds = data.designs.map((d) => d.id);
  await prisma.design.deleteMany({ where: { id: { notIn: designIds } } });
  for (const d of data.designs) {
    await prisma.design.upsert({
      where: { id: d.id },
      create: { id: d.id, name: d.name, category: d.category, src: d.src, enabled: d.enabled, order: d.order },
      update: { name: d.name, category: d.category, src: d.src, enabled: d.enabled, order: d.order },
    });
  }
}
