import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { customerDb, magicTokenDb } from "@/lib/db";

const CUSTOMER_COOKIE = "customer_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const MAGIC_TOKEN_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

export async function createMagicToken(email: string): Promise<{ token: string; customerId: string }> {
  // Find or create customer (create with just email)
  let customer = await customerDb.findByEmail(email);
  if (!customer) {
    customer = await customerDb.create({ email, name: "" });
  }

  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + MAGIC_TOKEN_EXPIRY_MS).toISOString();

  await magicTokenDb.create({
    customerId: customer.id,
    token,
    expiresAt,
  });

  return { token, customerId: customer.id };
}

export async function verifyMagicToken(token: string): Promise<{
  ok: boolean;
  customer?: { id: string; email: string; name: string };
  error?: string;
}> {
  const magicToken = await magicTokenDb.findByToken(token);

  if (!magicToken) {
    return { ok: false, error: "invalid" };
  }

  if (magicToken.usedAt) {
    return { ok: false, error: "used" };
  }

  if (new Date(magicToken.expiresAt) < new Date()) {
    return { ok: false, error: "expired" };
  }

  // Mark token as used
  await magicTokenDb.markUsed(magicToken.id);

  // Create session token for the customer
  const sessionToken = crypto.randomUUID();
  await customerDb.updateById(magicToken.customerId, { sessionToken, lastLoginAt: new Date() } as Record<string, unknown>);

  // Set the session cookie
  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_COOKIE, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });

  const customer = await customerDb.findById(magicToken.customerId);
  if (!customer) {
    return { ok: false, error: "customer_not_found" };
  }

  return {
    ok: true,
    customer: { id: customer.id, email: customer.email, name: customer.name },
  };
}

export async function getAuthenticatedCustomer(): Promise<ReturnType<typeof customerDb.findById>> {
  const cookieStore = await cookies();
  const session = cookieStore.get(CUSTOMER_COOKIE);
  if (!session?.value) return null;

  return await customerDb.findBySessionToken(session.value);
}

export async function clearCustomerSession(): Promise<void> {
  const cookieStore = await cookies();
  const session = cookieStore.get(CUSTOMER_COOKIE);

  if (session?.value) {
    // Clear session token from DB
    const customer = await customerDb.findBySessionToken(session.value);
    if (customer) {
      await customerDb.updateById(customer.id, { sessionToken: null } as Record<string, unknown>);
    }
  }

  cookieStore.delete(CUSTOMER_COOKIE);
}

export async function getAuthenticatedCustomerFromRequest(req: NextRequest): Promise<Awaited<ReturnType<typeof customerDb.findBySessionToken>>> {
  const session = req.cookies.get(CUSTOMER_COOKIE);
  if (!session?.value) return null;
  return await customerDb.findBySessionToken(session.value);
}

export async function requireCustomerApi(req: NextRequest): Promise<NextResponse | null> {
  const customer = await getAuthenticatedCustomerFromRequest(req);
  if (!customer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
