import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { prisma } from "@/lib/db";
import { readDesigns } from "@/lib/designs";

// GET /api/admin/designs — all designs + categories (including disabled)
export async function GET() {
  try {
    const data = await readDesigns();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ categories: [], designs: [] });
  }
}

// POST /api/admin/designs — upload new design (FormData: file, name, category)
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const name = (formData.get("name") as string)?.trim();
    const category = (formData.get("category") as string)?.trim();

    if (!file || !name || !category) {
      return NextResponse.json({ error: "Missing file, name, or category" }, { status: 400 });
    }

    // Validate SVG
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "svg") {
      return NextResponse.json({ error: "Only SVG files are allowed" }, { status: 400 });
    }

    // Ensure category exists
    const cat = await prisma.designCategory.findUnique({ where: { id: category } });
    if (!cat) {
      return NextResponse.json({ error: "Category not found" }, { status: 400 });
    }

    // Generate safe filename
    const safeName = name
      .replace(/[^a-zA-Z0-9\u0370-\u03FF\s-]/g, "")
      .replace(/\s+/g, "-")
      .toLowerCase();
    const timestamp = Date.now();
    const fileName = `${safeName}-${timestamp}.svg`;

    // Write SVG file to public/ (works locally; on Vercel this will need blob storage later)
    const dir = path.join(process.cwd(), "public/images/designs", category);
    try { await fs.mkdir(dir, { recursive: true }); } catch { /* may be read-only */ }

    const absPath = path.join(dir, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(absPath, buffer);

    // Generate unique ID
    const id = `${category}-${safeName}-${timestamp}`;

    // Get max order for this category
    const maxOrderResult = await prisma.design.aggregate({
      where: { category },
      _max: { order: true },
    });
    const maxOrder = maxOrderResult._max.order ?? -1;

    const entry = {
      id,
      name,
      category,
      src: `/images/designs/${category}/${fileName}`,
      enabled: true,
      order: maxOrder + 1,
    };

    await prisma.design.create({ data: entry });

    return NextResponse.json({ ok: true, design: entry });
  } catch (err) {
    console.error("Design upload failed:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// PUT /api/admin/designs — update a design (name, category, enabled)
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, category, enabled } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing design id" }, { status: 400 });
    }

    const existing = await prisma.design.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Design not found" }, { status: 404 });
    }

    const design = await prisma.design.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(category !== undefined && { category }),
        ...(enabled !== undefined && { enabled }),
      },
    });

    return NextResponse.json({ ok: true, design });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// DELETE /api/admin/designs?id=xxx — delete design + file
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const design = await prisma.design.findUnique({ where: { id } });
    if (!design) {
      return NextResponse.json({ error: "Design not found" }, { status: 404 });
    }

    // Delete the SVG file
    try {
      const absPath = path.join(process.cwd(), "public", design.src);
      await fs.unlink(absPath);
    } catch {
      // File may already be deleted or read-only
    }

    await prisma.design.delete({ where: { id } });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

// PATCH /api/admin/designs — manage categories or reorder designs
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();

    switch (body.action) {
      case "addCategory": {
        const { id, label } = body;
        if (!id || !label) {
          return NextResponse.json({ error: "Missing id or label" }, { status: 400 });
        }
        const existing = await prisma.designCategory.findUnique({ where: { id } });
        if (existing) {
          return NextResponse.json({ error: "Category already exists" }, { status: 400 });
        }
        const maxOrderResult = await prisma.designCategory.aggregate({ _max: { order: true } });
        const maxOrder = maxOrderResult._max.order ?? -1;
        await prisma.designCategory.create({ data: { id, label, order: maxOrder + 1 } });

        // Create directory (works locally)
        const dir = path.join(process.cwd(), "public/images/designs", id);
        try { await fs.mkdir(dir, { recursive: true }); } catch { /* may be read-only */ }
        break;
      }

      case "renameCategory": {
        const cat = await prisma.designCategory.findUnique({ where: { id: body.id } });
        if (!cat) {
          return NextResponse.json({ error: "Category not found" }, { status: 404 });
        }
        await prisma.designCategory.update({ where: { id: body.id }, data: { label: body.label } });
        break;
      }

      case "deleteCategory": {
        const cat = await prisma.designCategory.findUnique({ where: { id: body.id } });
        if (!cat) {
          return NextResponse.json({ error: "Category not found" }, { status: 404 });
        }
        const hasDesigns = await prisma.design.count({ where: { category: body.id } });
        if (hasDesigns > 0) {
          return NextResponse.json(
            { error: "Category has designs. Delete them first." },
            { status: 400 }
          );
        }
        await prisma.designCategory.delete({ where: { id: body.id } });
        break;
      }

      case "reorderCategories": {
        const { order } = body;
        if (!Array.isArray(order)) {
          return NextResponse.json({ error: "Missing order array" }, { status: 400 });
        }
        for (let i = 0; i < order.length; i++) {
          await prisma.designCategory.update({
            where: { id: order[i] },
            data: { order: i },
          });
        }
        break;
      }

      case "reorderDesigns": {
        const { order } = body;
        if (!Array.isArray(order)) {
          return NextResponse.json({ error: "Missing order array" }, { status: 400 });
        }
        for (let i = 0; i < order.length; i++) {
          await prisma.design.update({
            where: { id: order[i] },
            data: { order: i },
          });
        }
        break;
      }

      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    const data = await readDesigns();
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
