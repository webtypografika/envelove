import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPassword, setAdminSession, clearAdminSession } from "@/lib/admin-auth";

// POST /api/admin/auth — login
export async function POST(req: NextRequest) {
  const { password } = await req.json();

  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: "Λάθος κωδικός" }, { status: 401 });
  }

  await setAdminSession();
  return NextResponse.json({ success: true });
}

// DELETE /api/admin/auth — logout
export async function DELETE() {
  await clearAdminSession();
  return NextResponse.json({ success: true });
}
