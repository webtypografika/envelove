import { NextRequest, NextResponse } from "next/server";
import { verifyMagicToken } from "@/lib/customer-auth";

// POST /api/auth/verify
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { token } = body;

  if (!token) {
    return NextResponse.json({ ok: false, error: "Token is required" }, { status: 400 });
  }

  const result = await verifyMagicToken(token);

  if (!result.ok) {
    const errorMessages: Record<string, string> = {
      invalid: "Μη έγκυρος σύνδεσμος.",
      used: "Ο σύνδεσμος έχει ήδη χρησιμοποιηθεί.",
      expired: "Ο σύνδεσμος έχει λήξει.",
      customer_not_found: "Ο λογαριασμός δεν βρέθηκε.",
    };
    return NextResponse.json({
      ok: false,
      error: errorMessages[result.error!] || "Σφάλμα επαλήθευσης.",
    });
  }

  return NextResponse.json({ ok: true, customer: result.customer });
}
