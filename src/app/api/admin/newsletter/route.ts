import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { Resend } from "resend";

// GET /api/admin/newsletter — get all customer emails
export async function GET() {
  const customers = await prisma.customer.findMany({
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(customers);
}

// POST /api/admin/newsletter — send newsletter
export async function POST(req: NextRequest) {
  const { subject, html, testEmail } = await req.json();

  if (!subject || !html) {
    return NextResponse.json(
      { error: "Συμπληρώστε θέμα και περιεχόμενο." },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Δεν έχει οριστεί RESEND_API_KEY." },
      { status: 500 }
    );
  }

  const resend = new Resend(apiKey);
  const fromEmail = process.env.RESEND_FROM || "Envelove.gr <noreply@envelove.gr>";

  // Test mode: send only to test email
  if (testEmail) {
    try {
      await resend.emails.send({
        from: fromEmail,
        to: testEmail,
        subject,
        html,
      });
      return NextResponse.json({ success: true, sent: 1, test: true });
    } catch (error) {
      console.error("Test email error:", error);
      return NextResponse.json(
        { error: "Αποτυχία αποστολής δοκιμαστικού email." },
        { status: 500 }
      );
    }
  }

  // Production: send to all customers
  const customers = await prisma.customer.findMany({
    select: { email: true, name: true },
  });

  if (customers.length === 0) {
    return NextResponse.json(
      { error: "Δεν βρέθηκαν πελάτες." },
      { status: 400 }
    );
  }

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  // Send in batches of 10 to respect rate limits
  const batchSize = 10;
  for (let i = 0; i < customers.length; i += batchSize) {
    const batch = customers.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map((c) =>
        resend.emails.send({
          from: fromEmail,
          to: c.email,
          subject,
          html: html.replace(/\{\{name\}\}/g, c.name.split(" ")[0]),
        })
      )
    );

    for (const r of results) {
      if (r.status === "fulfilled") {
        sent++;
      } else {
        failed++;
        errors.push(r.reason?.message || "Unknown error");
      }
    }

    // Small delay between batches
    if (i + batchSize < customers.length) {
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  return NextResponse.json({ success: true, sent, failed, errors: errors.slice(0, 5) });
}
