/**
 * Seed script: migrate JSON files → PostgreSQL via Prisma
 * Run with: npx tsx prisma/seed-data.ts
 */
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { readFileSync, readdirSync } from "fs";
import path from "path";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  // 1. Canvas Templates
  const templatesDir = path.join(process.cwd(), "src/data/canvas-templates");
  const templateFiles = readdirSync(templatesDir).filter((f) => f.endsWith(".json"));
  console.log(`Seeding ${templateFiles.length} canvas templates...`);
  for (const file of templateFiles) {
    const stampModelId = file.replace(".json", "");
    const canvasJson = readFileSync(path.join(templatesDir, file), "utf-8");
    await prisma.canvasTemplate.upsert({
      where: { stampModelId },
      create: { stampModelId, canvasJson },
      update: { canvasJson },
    });
  }
  console.log("  Canvas templates done.");

  // 2. Designs + Categories
  const designsRaw = readFileSync(path.join(process.cwd(), "src/data/designs.json"), "utf-8");
  const designsData = JSON.parse(designsRaw) as {
    categories: { id: string; label: string; order: number }[];
    designs: { id: string; name: string; category: string; src: string; enabled: boolean; order: number }[];
  };

  console.log(`Seeding ${designsData.categories.length} design categories...`);
  for (const cat of designsData.categories) {
    await prisma.designCategory.upsert({
      where: { id: cat.id },
      create: { id: cat.id, label: cat.label, order: cat.order },
      update: { label: cat.label, order: cat.order },
    });
  }

  console.log(`Seeding ${designsData.designs.length} designs...`);
  for (const d of designsData.designs) {
    await prisma.design.upsert({
      where: { id: d.id },
      create: { id: d.id, name: d.name, category: d.category, src: d.src, enabled: d.enabled, order: d.order },
      update: { name: d.name, category: d.category, src: d.src, enabled: d.enabled, order: d.order },
    });
  }
  console.log("  Designs done.");

  // 3. Fonts
  const fontsRaw = readFileSync(path.join(process.cwd(), "src/data/fonts.json"), "utf-8");
  const fontsData = JSON.parse(fontsRaw) as Array<{
    name: string; category: string; regular: string;
    medium: string | null; bold: string | null; italic: string | null;
    variableWeight: string | null; enabled: boolean; minFontPt: number;
    maxStretchPct: number; builtIn: boolean; defaultWeight: string;
  }>;

  console.log(`Seeding ${fontsData.length} fonts...`);
  for (let i = 0; i < fontsData.length; i++) {
    const f = fontsData[i];
    await prisma.font.upsert({
      where: { name: f.name },
      create: {
        name: f.name, category: f.category, regular: f.regular,
        medium: f.medium, bold: f.bold, italic: f.italic,
        variableWeight: f.variableWeight, enabled: f.enabled,
        minFontPt: f.minFontPt, maxStretchPct: f.maxStretchPct,
        builtIn: f.builtIn, defaultWeight: f.defaultWeight, order: i,
      },
      update: {
        category: f.category, regular: f.regular,
        medium: f.medium, bold: f.bold, italic: f.italic,
        variableWeight: f.variableWeight, enabled: f.enabled,
        minFontPt: f.minFontPt, maxStretchPct: f.maxStretchPct,
        builtIn: f.builtIn, defaultWeight: f.defaultWeight, order: i,
      },
    });
  }
  console.log("  Fonts done.");

  // 4. Product Overrides
  const overridesRaw = readFileSync(path.join(process.cwd(), "src/data/stamps-overrides.json"), "utf-8");
  const overrides = JSON.parse(overridesRaw) as Record<string, unknown>;
  const overrideEntries = Object.entries(overrides);

  console.log(`Seeding ${overrideEntries.length} product overrides...`);
  for (const [stampModelId, data] of overrideEntries) {
    await prisma.productOverride.upsert({
      where: { stampModelId },
      create: { stampModelId, data: JSON.stringify(data) },
      update: { data: JSON.stringify(data) },
    });
  }
  console.log("  Product overrides done.");

  console.log("\nSeed complete!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
