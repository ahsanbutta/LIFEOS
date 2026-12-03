import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

/** Shared admin guard: session + role === 'admin', else 403. */
async function requireAdmin() {
  const session = await getSession();
  if (!session?.userId) {
    return { session: null, error: NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 }) };
  }
  if (session.role !== "admin") {
    return { session: null, error: NextResponse.json({ ok: false, error: "Forbidden — admin only" }, { status: 403 }) };
  }
  return { session, error: null };
}

/** GET /api/admin/stats — platform totals. Admin only. */
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const [totalUsers, proUsers, totalTasks, totalTransactions, signupsLast30Days, activeToday] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { plan: "pro" } }),
      prisma.task.count(),
      prisma.transaction.count(),
      prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.activity
        .findMany({
          where: { createdAt: { gte: todayStart } },
          select: { userId: true },
          distinct: ["userId"],
        })
        .then((rows) => rows.length),
    ]);

  return NextResponse.json({
    ok: true,
    data: {
      totalUsers,
      proUsers,
      totalTasks,
      totalTransactions,
      signupsLast30Days,
      activeUsersToday: activeToday,
    },
  });
}
