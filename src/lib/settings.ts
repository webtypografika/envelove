import { prisma } from "@/lib/db";

// Default shipping settings
const DEFAULTS: Record<string, string> = {
  shipping_cost: "3.50",
  free_shipping_threshold: "50",
  cod_surcharge: "2.00",
  in_store_pickup: "true",
};

export async function getSetting(key: string): Promise<string> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? DEFAULTS[key] ?? "";
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  const stored: Record<string, string> = {};
  for (const row of rows) {
    if (!row.key.startsWith("int_")) {
      stored[row.key] = row.value;
    }
  }
  return { ...DEFAULTS, ...stored };
}

export async function getShippingSettings() {
  const map = await getAllSettings();

  return {
    shippingCost: parseFloat(map.shipping_cost),
    freeShippingThreshold: parseFloat(map.free_shipping_threshold),
    codSurcharge: parseFloat(map.cod_surcharge),
    inStorePickup: map.in_store_pickup === "true",
  };
}

export async function setSetting(key: string, value: string) {
  await prisma.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function setSettings(updates: Record<string, string>) {
  const ops = Object.entries(updates).map(([key, value]) =>
    prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })
  );
  await prisma.$transaction(ops);
}
