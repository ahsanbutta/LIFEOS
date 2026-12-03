import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({
  roadmapId: z.string().optional().nullable(),
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  done: z.boolean().optional(),
});

// NOTE: LearningPlan has no userId column in the schema — ownership is enforced
// through its parent roadmap (roadmap.userId).
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const existing = await db.learningPlan.findFirst({
    where: { id: params.id, roadmap: { userId: session.userId } },
  });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Learning plan not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  if (parsed.data.roadmapId) {
    const roadmap = await db.roadmap.findFirst({
      where: { id: parsed.data.roadmapId, userId: session.userId },
    });
    if (!roadmap) {
      return NextResponse.json({ ok: false, error: "Roadmap not found" }, { status: 404 });
    }
  }
  const { roadmapId, ...rest } = parsed.data;
  const plan = await db.learningPlan.update({
    where: { id: params.id },
    data: {
      ...rest,
      ...(roadmapId ? { roadmap: { connect: { id: roadmapId } } } : {}),
    },
  });
  return NextResponse.json({ ok: true, data: plan });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const result = await db.learningPlan.deleteMany({
    where: { id: params.id, roadmap: { userId: session.userId } },
  });
  if (result.count === 0) {
    return NextResponse.json({ ok: false, error: "Learning plan not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: { deleted: true } });
}
