import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

// Schema stores status/priority as lowercase strings
// (status: todo | in_progress | done; priority: low | medium | high).
const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
  category: z.string().optional().nullable(),
});

function normalizeStatus(v: string | null) {
  if (!v) return undefined;
  const map: Record<string, string> = {
    todo: "todo",
    in_progress: "in_progress",
    inprogress: "in_progress",
    done: "done",
  };
  return map[v.toLowerCase()] ?? v.toLowerCase();
}

function normalizePriority(v: string | null) {
  if (!v) return undefined;
  return v.toLowerCase();
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const status = normalizeStatus(searchParams.get("status"));
  const priority = normalizePriority(searchParams.get("priority"));
  const q = searchParams.get("q")?.trim();

  const where: Record<string, unknown> = { userId: session.userId };
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const tasks = await db.task.findMany({
    where: where as never,
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ok: true, data: tasks });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = taskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { dueDate, ...rest } = parsed.data;
  const task = await db.task.create({
    data: {
      ...rest,
      userId: session.userId,
      dueDate: dueDate ? new Date(dueDate) : null,
    },
  });
  return NextResponse.json({ ok: true, data: task }, { status: 201 });
}
