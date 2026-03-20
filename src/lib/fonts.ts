import { prisma } from "@/lib/db";

export interface FontEntry {
  name: string;
  category: string;
  regular: string;
  medium: string | null;
  bold: string | null;
  italic: string | null;
  variableWeight: string | null;
  defaultWeight: "normal" | "500" | "bold";
  enabled: boolean;
  minFontPt: number;
  maxStretchPct: number;
  builtIn: boolean;
}

export async function readFonts(): Promise<FontEntry[]> {
  try {
    const rows = await prisma.font.findMany({ orderBy: { order: "asc" } });
    return rows.map((r) => ({
      name: r.name,
      category: r.category,
      regular: r.regular ?? "",
      medium: r.medium,
      bold: r.bold,
      italic: r.italic,
      variableWeight: r.variableWeight,
      defaultWeight: r.defaultWeight as "normal" | "500" | "bold",
      enabled: r.enabled,
      minFontPt: r.minFontPt,
      maxStretchPct: r.maxStretchPct,
      builtIn: r.builtIn,
    }));
  } catch {
    return [];
  }
}

export async function writeFonts(fonts: FontEntry[]) {
  // Delete all existing fonts and re-insert in order
  await prisma.font.deleteMany();
  for (let i = 0; i < fonts.length; i++) {
    const f = fonts[i];
    await prisma.font.create({
      data: {
        name: f.name,
        category: f.category,
        regular: f.regular || null,
        medium: f.medium,
        bold: f.bold,
        italic: f.italic,
        variableWeight: f.variableWeight,
        enabled: f.enabled,
        minFontPt: f.minFontPt,
        maxStretchPct: f.maxStretchPct,
        builtIn: f.builtIn,
        defaultWeight: f.defaultWeight,
        order: i,
      },
    });
  }
}

export async function addFont(entry: FontEntry) {
  const existing = await prisma.font.findUnique({ where: { name: entry.name } });
  if (existing) {
    await prisma.font.update({
      where: { name: entry.name },
      data: {
        category: entry.category,
        regular: entry.regular || null,
        medium: entry.medium,
        bold: entry.bold,
        italic: entry.italic,
        variableWeight: entry.variableWeight,
        enabled: entry.enabled,
        minFontPt: entry.minFontPt,
        maxStretchPct: entry.maxStretchPct,
        builtIn: entry.builtIn,
        defaultWeight: entry.defaultWeight,
      },
    });
  } else {
    const maxOrder = await prisma.font.aggregate({ _max: { order: true } });
    await prisma.font.create({
      data: {
        name: entry.name,
        category: entry.category,
        regular: entry.regular || null,
        medium: entry.medium,
        bold: entry.bold,
        italic: entry.italic,
        variableWeight: entry.variableWeight,
        enabled: entry.enabled,
        minFontPt: entry.minFontPt,
        maxStretchPct: entry.maxStretchPct,
        builtIn: entry.builtIn,
        defaultWeight: entry.defaultWeight,
        order: (maxOrder._max.order ?? -1) + 1,
      },
    });
  }
}

export async function updateFont(name: string, updates: Partial<FontEntry>) {
  const existing = await prisma.font.findUnique({ where: { name } });
  if (!existing) throw new Error(`Font "${name}" not found`);
  await prisma.font.update({
    where: { name },
    data: {
      ...(updates.category !== undefined && { category: updates.category }),
      ...(updates.regular !== undefined && { regular: updates.regular || null }),
      ...(updates.medium !== undefined && { medium: updates.medium }),
      ...(updates.bold !== undefined && { bold: updates.bold }),
      ...(updates.italic !== undefined && { italic: updates.italic }),
      ...(updates.variableWeight !== undefined && { variableWeight: updates.variableWeight }),
      ...(updates.enabled !== undefined && { enabled: updates.enabled }),
      ...(updates.minFontPt !== undefined && { minFontPt: updates.minFontPt }),
      ...(updates.maxStretchPct !== undefined && { maxStretchPct: updates.maxStretchPct }),
      ...(updates.builtIn !== undefined && { builtIn: updates.builtIn }),
      ...(updates.defaultWeight !== undefined && { defaultWeight: updates.defaultWeight }),
    },
  });
}

export async function deleteFont(name: string): Promise<string | null> {
  const existing = await prisma.font.findUnique({ where: { name } });
  if (!existing) throw new Error(`Font "${name}" not found`);
  await prisma.font.delete({ where: { name } });
  return existing.regular;
}

/** Generate @font-face CSS string from font entries */
export async function generateFontsCss(fonts?: FontEntry[]): Promise<string> {
  const list = fonts ?? (await readFonts());
  const rules: string[] = [
    "/* Auto-generated font-face rules */\n",
  ];

  for (const f of list) {
    if (f.variableWeight) {
      rules.push(
        `@font-face { font-family: "${f.name}"; src: url("${f.regular}") format("truetype"); font-weight: ${f.variableWeight}; font-display: swap; }`
      );
      if (f.italic) {
        rules.push(
          `@font-face { font-family: "${f.name}"; src: url("${f.italic}") format("truetype"); font-weight: ${f.variableWeight}; font-style: italic; font-display: swap; }`
        );
      }
    } else {
      const fmt = f.regular.endsWith(".otf") ? "opentype" : "truetype";
      rules.push(
        `@font-face { font-family: "${f.name}"; src: url("${f.regular}") format("${fmt}"); font-weight: 400; font-display: swap; }`
      );
      if (f.medium) {
        const mfmt = f.medium.endsWith(".otf") ? "opentype" : "truetype";
        rules.push(
          `@font-face { font-family: "${f.name}"; src: url("${f.medium}") format("${mfmt}"); font-weight: 500; font-display: swap; }`
        );
      }
      if (f.bold) {
        const bfmt = f.bold.endsWith(".otf") ? "opentype" : "truetype";
        rules.push(
          `@font-face { font-family: "${f.name}"; src: url("${f.bold}") format("${bfmt}"); font-weight: 700; font-display: swap; }`
        );
      }
    }
  }

  return rules.join("\n") + "\n";
}
