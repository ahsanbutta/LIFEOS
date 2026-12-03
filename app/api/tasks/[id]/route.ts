import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  category: z.string().optional().nullable(),
});

async function getOwnedTask(userId: string, id: string) {
  return db.task.findFirst({ where: { id, userId } });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const existing = await getOwnedTask(session.userId, params.id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Task not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { dueDate, ...rest } = parsed.data;
  const data: Record<string, unknown> = { ...rest };
  if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;

  const task = await db.task.update({ where: { id: params.id }, data: data as never });

  // Completing a task also writes an Activity row.
  if (parsed.data.status === "done" && existing.status !== "done") {
    await db.activity.create({
      data: {
        userId: session.userId,
        action: "task_completed",
        detail: `Completed task: ${existing.title}`,
      },
    });
  }
  return NextResponse.json({ ok: true, data: task });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const result = await db.task.deleteMany({ where: { id: params.id, userId: session.userId } });
  if (result.count === 0) {
    return NextResponse.json({ ok: false, error: "Task not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: { deleted: true } });
}
