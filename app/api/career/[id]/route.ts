import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  status: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const existing = await db.roadmap.findFirst({
    where: { id: params.id, userId: session.userId },
  });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Roadmap not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const roadmap = await db.roadmap.update({
    where: { id: params.id },
    data: parsed.data,
  });
  return NextResponse.json({ ok: true, data: roadmap });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const existing = await db.roadmap.findFirst({
    where: { id: params.id, userId: session.userId },
  });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Roadmap not found" }, { status: 404 });
  }
  // LearningPlan has no userId — it is scoped through its roadmap (already verified owned).
  await db.learningPlan.deleteMany({ where: { roadmapId: params.id } });
  await db.roadmap.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true, data: { deleted: true } });
}
