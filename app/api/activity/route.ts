import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** GET /api/activity — recent activity for the dashboard.
 *  Read-only, scoped to the logged-in user's own rows. */
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const limitParam = Number(req.nextUrl.searchParams.get("limit") ?? 20);
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 50) : 20;

  const rows = await prisma.activity.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { id: true, action: true, detail: true, createdAt: true },
  });

  return NextResponse.json({ ok: true, data: rows });
}
