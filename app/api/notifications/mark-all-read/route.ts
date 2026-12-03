import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";

export async function POST(_req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const result = await db.notification.updateMany({
    where: { userId: session.userId, read: false },
    data: { read: true },
  });
  return NextResponse.json({ ok: true, data: { updated: result.count } });
}
