import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Keys that should be masked when returned
const SENSITIVE_KEYS = [
  "SMTP_PASS", "VIVA_CLIENT_SECRET", "PAYPAL_CLIENT_SECRET",
  "ELORUS_API_KEY", "ACS_API_KEY", "ACS_PASSWORD",
  "ELTA_PASSWORD", "ELTA_API_KEY", "NEXDAY_TOKEN",
  "AADE_PASSWORD",
];

// GET /api/admin/integrations — get all integration settings
export async function GET() {
  const rows = await prisma.setting.findMany({
    where: { key: { startsWith: "int_" } },
  });

  const result: Record<string, string> = {};
  for (const row of rows) {
    const key = row.key.slice(4); // strip int_ prefix
    const value = row.value;
    // Mask sensitive values (show only last 4 chars)
    if (SENSITIVE_KEYS.includes(key) && value.length > 4) {
      result[key] = "\u2022".repeat(value.length - 4) + value.slice(-4);
    } else {
      result[key] = value;
    }
  }

  return NextResponse.json({ settings: result });
}

// PUT /api/admin/integrations — save integration settings
export async function PUT(req: NextRequest) {
  const body = await req.json();

  // Read current values to check for masked entries
  const rows = await prisma.setting.findMany({
    where: { key: { startsWith: "int_" } },
  });
  const stored: Record<string, string> = {};
  for (const row of rows) {
    stored[row.key] = row.value;
  }

  const ops = [];
  for (const [key, value] of Object.entries(body)) {
    const strValue = String(value);
    const dbKey = `int_${key}`;
    // Skip masked values (they contain bullets)
    if (strValue.includes("\u2022")) continue;
    // Empty values — delete from DB
    if (!strValue.trim()) {
      ops.push(prisma.setting.deleteMany({ where: { key: dbKey } }));
      continue;
    }
    ops.push(
      prisma.setting.upsert({
        where: { key: dbKey },
        update: { value: strValue },
        create: { key: dbKey, value: strValue },
      })
    );
  }

  if (ops.length > 0) {
    await prisma.$transaction(ops);
  }

  return NextResponse.json({ success: true });
}
