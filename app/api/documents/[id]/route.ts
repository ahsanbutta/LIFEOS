import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { readFile, unlink } from "fs/promises";
import path from "path";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const doc = await db.document.findFirst({ where: { id: params.id, userId: session.userId } });
  if (!doc) {
    return NextResponse.json({ ok: false, error: "Document not found" }, { status: 404 });
  }
  const { searchParams } = new URL(req.url);
  if (!searchParams.has("download")) {
    return NextResponse.json({ ok: true, data: doc });
  }
  // Serve the file only if owned by the requesting user (checked above).
  const absPath = path.join(process.cwd(), doc.filePath);
  let buffer: Buffer;
  try {
    buffer = await readFile(absPath);
  } catch {
    return NextResponse.json({ ok: false, error: "File not found on disk" }, { status: 404 });
  }
  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      "Content-Type": doc.mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(doc.name)}"`,
      "Content-Length": String(buffer.length),
    },
  });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const doc = await db.document.findFirst({ where: { id: params.id, userId: session.userId } });
  if (!doc) {
    return NextResponse.json({ ok: false, error: "Document not found" }, { status: 404 });
  }
  await db.document.delete({ where: { id: params.id } });
  // Also delete the file from disk (best effort — the DB row is already gone).
  try {
    await unlink(path.join(process.cwd(), doc.filePath));
  } catch {
    // File already missing; nothing to do.
  }
  return NextResponse.json({ ok: true, data: { deleted: true } });
}
