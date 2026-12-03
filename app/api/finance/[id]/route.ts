import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const result = await db.transaction.deleteMany({
    where: { id: params.id, userId: session.userId },
  });
  if (result.count === 0) {
    return NextResponse.json({ ok: false, error: "Transaction not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: { deleted: true } });
}
