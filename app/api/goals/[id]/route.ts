import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  targetDate: z.string().optional().nullable(),
  progress: z.number().int().min(0).max(100).optional(),
  status: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const existing = await db.goal.findFirst({ where: { id: params.id, userId: session.userId } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Goal not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { targetDate, ...rest } = parsed.data;
  const data: Record<string, unknown> = { ...rest };
  if (targetDate !== undefined) data.targetDate = targetDate ? new Date(targetDate) : null;
  const goal = await db.goal.update({
    where: { id: params.id },
    data: data as never,
    include: { milestones: { orderBy: { title: "asc" } } },
  });
  return NextResponse.json({ ok: true, data: goal });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const existing = await db.goal.findFirst({ where: { id: params.id, userId: session.userId } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Goal not found" }, { status: 404 });
  }
  await db.milestone.deleteMany({ where: { goalId: params.id } });
  await db.goal.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true, data: { deleted: true } });
}
