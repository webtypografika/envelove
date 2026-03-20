import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

// POST /api/admin/upload-image — upload an image to public/images/invitations/
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    // Validate image type
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["jpg", "jpeg", "png", "webp"].includes(ext)) {
      return NextResponse.json({ error: "Only JPG, PNG, WEBP allowed" }, { status: 400 });
    }

    // Generate safe filename with timestamp
    const baseName = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .toLowerCase();
    const fileName = `${baseName}-${Date.now()}.${ext}`;

    // Write to public/images/invitations/
    const dir = path.join(process.cwd(), "public/images/invitations");
    try { await fs.mkdir(dir, { recursive: true }); } catch { /* may be read-only */ }

    const absPath = path.join(dir, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(absPath, buffer);

    const publicPath = `/images/invitations/${fileName}`;

    return NextResponse.json({ ok: true, path: publicPath });
  } catch (err) {
    console.error("Image upload failed:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
