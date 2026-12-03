import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";

export async function GET(_req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const notifications = await db.notification.findMany({
    where: { userId: session.userId },
    orderBy: [{ read: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ok: true, data: notifications });
}
