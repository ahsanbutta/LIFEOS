import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.number().positive("Amount must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  note: z.string().optional().nullable(),
  date: z.string().optional().nullable(),
});

function monthRange(month: string) {
  const start = new Date(`${month}-01T00:00:00`);
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  return { gte: start, lt: end };
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const month = searchParams.get("month");
  const category = searchParams.get("category");

  const where: Record<string, unknown> = { userId: session.userId };
  if (type === "income" || type === "expense") where.type = type;
  if (category) where.category = category;
  if (month && /^\d{4}-\d{2}$/.test(month)) where.date = monthRange(month);

  const transactions = await db.transaction.findMany({
    where: where as never,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ok: true, data: transactions });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const tx = await db.transaction.create({
    data: {
      userId: session.userId,
      type: parsed.data.type,
      amount: parsed.data.amount,
      category: parsed.data.category,
      note: parsed.data.note ?? null,
      date: parsed.data.date ? new Date(parsed.data.date) : new Date(),
    } as never,
  });
  return NextResponse.json({ ok: true, data: tx }, { status: 201 });
}
