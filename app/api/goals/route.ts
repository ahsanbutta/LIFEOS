import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

// Goal status is a lowercase string in the schema (default "active").
const goalSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  targetDate: z.string().optional().nullable(),
  progress: z.number().int().min(0).max(100).optional().default(0),
  status: z.string().optional().default("active"),
});

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const where: Record<string, unknown> = { userId: session.userId };
  if (status) where.status = status;
  const goals = await db.goal.findMany({
    where: where as never,
    include: { milestones: { orderBy: { title: "asc" } } },
    orderBy: [{ targetDate: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ok: true, data: goals });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = goalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { targetDate, ...rest } = parsed.data;
  const goal = await db.goal.create({
    data: {
      ...rest,
      userId: session.userId,
      targetDate: targetDate ? new Date(targetDate) : null,
    },
    include: { milestones: true },
  });
  return NextResponse.json({ ok: true, data: goal }, { status: 201 });
}
