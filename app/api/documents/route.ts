import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

function sanitizeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 100) || "file";
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const where: Record<string, unknown> = { userId: session.userId };
  if (category) where.category = category;
  const documents = await db.document.findMany({
    where: where as never,
    orderBy: [{ expiryDate: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ok: true, data: documents });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid form data" }, { status: 400 });
  }
  const file = form.get("file");
  if (!file || typeof file === "string" || typeof (file as File).arrayBuffer !== "function") {
    return NextResponse.json({ ok: false, error: "A file is required" }, { status: 400 });
  }
  const uploaded = file as File;
  const name = String(form.get("name") || uploaded.name || "Untitled").trim();
  const category = form.get("category") ? String(form.get("category")) : null;
  const expiryRaw = form.get("expiryDate") ? String(form.get("expiryDate")) : null;
  if (!name) {
    return NextResponse.json({ ok: false, error: "Name is required" }, { status: 400 });
  }
  if (expiryRaw && Number.isNaN(Date.parse(expiryRaw))) {
    return NextResponse.json({ ok: false, error: "Invalid expiry date" }, { status: 400 });
  }

  const dir = path.join(process.cwd(), "uploads", session.userId);
  await mkdir(dir, { recursive: true });
  const storedName = `${Date.now()}-${sanitizeName(uploaded.name)}`;
  const filePath = path.join(dir, storedName);
  const bytes = Buffer.from(await uploaded.arrayBuffer());
  await writeFile(filePath, bytes);

  const doc = await db.document.create({
    data: {
      userId: session.userId,
      name,
      category,
      expiryDate: expiryRaw ? new Date(expiryRaw) : null,
      filePath: path.join("uploads", session.userId, storedName),
      fileSize: bytes.length,
      mimeType: uploaded.type || null,
    },
  });
  return NextResponse.json({ ok: true, data: doc }, { status: 201 });
}
