import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// GET /api/admin/test-email — test SMTP connection
export async function GET() {
  const host = process.env.SMTP_HOST ?? "";
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER ?? "";
  const pass = process.env.SMTP_PASS ?? "";

  if (!host || !user || !pass) {
    return NextResponse.json({
      error: "Missing SMTP config",
      SMTP_HOST: host || "NOT SET",
      SMTP_PORT: port,
      SMTP_USER: user || "NOT SET",
      SMTP_PASS: pass ? `${pass.length} chars` : "NOT SET",
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    // Test connection
    await transporter.verify();

    // Send test email
    await transporter.sendMail({
      from: `"Envelove.gr" <${user}>`,
      to: user,
      subject: "Test email - Envelove.gr",
      html: "<p>Αυτό είναι δοκιμαστικό email από το envelove.gr</p>",
    });

    return NextResponse.json({ success: true, message: "Test email sent to " + user });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg });
  }
}
