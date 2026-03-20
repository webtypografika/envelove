import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const ADMIN_COOKIE = "admin_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function getAdminToken(): string {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD not set in environment");
  // Simple hash-like token derived from password
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "_envelove_admin_salt");
  let hash = 0;
  for (const byte of data) {
    hash = ((hash << 5) - hash + byte) | 0;
  }
  return `admin_${Math.abs(hash).toString(36)}`;
}

export function verifyAdminPassword(password: string): boolean {
  return password.trim() === (process.env.ADMIN_PASSWORD ?? "").trim();
}

export async function setAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, getAdminToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE);
  if (!session) return false;
  return session.value === getAdminToken();
}

export async function requireAdminApi(req: NextRequest): Promise<NextResponse | null> {
  const session = req.cookies.get(ADMIN_COOKIE);
  if (!session || session.value !== getAdminToken()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
