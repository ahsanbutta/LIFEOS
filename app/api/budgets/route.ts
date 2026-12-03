import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const budgetSchema = z.object({
  category: z.string().min(1, "Category is required"),
  monthlyLimit: z.number().positive("Monthly limit must be greater than 0"),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be YYYY-MM"),
});

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const where: Record<string, unknown> = { userId: session.userId };
  if (month) where.month = month;
  const budgets = await db.budget.findMany({
    where: where as never,
    orderBy: [{ month: "desc" }, { category: "asc" }],
  });
  return NextResponse.json({ ok: true, data: budgets });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = budgetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  // One budget per category per month: upsert on that key.
  const existing = await db.budget.findFirst({
    where: {
      userId: session.userId,
      category: parsed.data.category,
      month: parsed.data.month,
    },
  });
  const budget = existing
    ? await db.budget.update({
        where: { id: existing.id },
        data: { monthlyLimit: parsed.data.monthlyLimit },
      })
    : await db.budget.create({
        data: { ...parsed.data, userId: session.userId } as never,
      });
  return NextResponse.json({ ok: true, data: budget }, { status: existing ? 200 : 201 });
}
