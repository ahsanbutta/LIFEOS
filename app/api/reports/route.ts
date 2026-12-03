import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";

function toNumber(v: unknown): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number") return v;
  return Number(String(v)) || 0;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") === "monthly" ? "monthly" : "weekly";

  const now = new Date();
  let start: Date;
  let end: Date = now;
  if (type === "weekly") {
    start = new Date(now);
    start.setDate(start.getDate() - 7);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  const userId = session.userId;
  const [tasksCreated, tasksCompleted, transactions, goals, tasksByStatus] = await Promise.all([
    db.task.count({ where: { userId, createdAt: { gte: start, lte: end } } }),
    db.task.count({
      where: { userId, status: "done", updatedAt: { gte: start, lte: end } },
    }),
    db.transaction.findMany({
      where: { userId, date: { gte: start, lte: end } },
      select: { type: true, amount: true, category: true },
    }),
    db.goal.findMany({ where: { userId }, select: { progress: true, status: true } }),
    db.task.groupBy({ by: ["status"], where: { userId }, _count: { _all: true } }),
  ]);

  let incomeTotal = 0;
  let expensesTotal = 0;
  const expensesByCategory: Record<string, number> = {};
  for (const tx of transactions) {
    const amount = toNumber(tx.amount);
    if (tx.type === "income") {
      incomeTotal += amount;
    } else {
      expensesTotal += amount;
      expensesByCategory[tx.category] = (expensesByCategory[tx.category] ?? 0) + amount;
    }
  }
  const topCategories = Object.entries(expensesByCategory)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const goalCount = goals.length;
  const avgGoalProgress =
    goalCount === 0 ? 0 : Math.round(goals.reduce((s, g) => s + (g.progress ?? 0), 0) / goalCount);
  const completedGoals = goals.filter(
    (g) => g.status === "completed" || (g.progress ?? 0) >= 100
  ).length;

  return NextResponse.json({
    ok: true,
    data: {
      type,
      period: { start: start.toISOString(), end: end.toISOString() },
      tasksCreated,
      tasksCompleted,
      tasksByStatus: tasksByStatus.map((r) => ({ status: r.status, count: r._count._all })),
      incomeTotal,
      expensesTotal,
      savings: incomeTotal - expensesTotal,
      expensesByCategory: Object.entries(expensesByCategory).map(([category, total]) => ({
        category,
        total,
      })),
      topCategories,
      goals: { total: goalCount, completed: completedGoals, avgProgress: avgGoalProgress },
    },
  });
}
