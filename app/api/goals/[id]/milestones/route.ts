import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(1, "Title is required"),
});

const patchSchema = z.object({
  milestoneId: z.string().min(1, "milestoneId is required"),
  title: z.string().min(1).optional(),
  done: z.boolean().optional(),
});

async function recomputeProgress(goalId: string) {
  const milestones = await db.milestone.findMany({ where: { goalId } });
  const total = milestones.length;
  const done = milestones.filter((m) => m.done).length;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);
  await db.goal.update({ where: { id: goalId }, data: { progress } });
  return progress;
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const goal = await db.goal.findFirst({ where: { id: params.id, userId: session.userId } });
  if (!goal) {
    return NextResponse.json({ ok: false, error: "Goal not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const milestone = await db.milestone.create({
    data: { goalId: params.id, title: parsed.data.title, done: false } as never,
  });
  await recomputeProgress(params.id);
  return NextResponse.json({ ok: true, data: milestone }, { status: 201 });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const goal = await db.goal.findFirst({ where: { id: params.id, userId: session.userId } });
  if (!goal) {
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
  const existing = await db.milestone.findFirst({
    where: { id: parsed.data.milestoneId, goalId: params.id },
  });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Milestone not found" }, { status: 404 });
  }
  const data: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) data.title = parsed.data.title;
  if (parsed.data.done !== undefined) data.done = parsed.data.done;
  const milestone = await db.milestone.update({
    where: { id: parsed.data.milestoneId },
    data: data as never,
  });
  const progress = await recomputeProgress(params.id);
  return NextResponse.json({ ok: true, data: { ...milestone, goalProgress: progress } });
}
