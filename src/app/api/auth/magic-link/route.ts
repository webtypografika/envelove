import { NextRequest, NextResponse } from "next/server";
import { createMagicToken } from "@/lib/customer-auth";
import { sendMagicLink } from "@/lib/email";

// POST /api/auth/magic-link
export async function POST(req: NextRequest) {
  const body = await req.json();
  const email = body.email?.trim()?.toLowerCase();

  if (!email) {
    return NextResponse.json({ ok: false, error: "Email is required" }, { status: 400 });
  }

  // Basic email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 });
  }

  const { token } = await createMagicToken(email);

  // Send magic link email (non-blocking for response, but we await it)
  try {
    await sendMagicLink(email, token);
  } catch (err) {
    console.error("Failed to send magic link email:", err);
  }

  // Always return ok (don't reveal if email exists)
  return NextResponse.json({ ok: true });
}
