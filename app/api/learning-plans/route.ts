import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const planSchema = z.object({
  roadmapId: z.string().optional().nullable(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  done: z.boolean().optional().default(false),
});

// NOTE: LearningPlan has no userId column in the schema — ownership is enforced
// through its parent roadmap (roadmap.userId).
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const roadmapId = searchParams.get("roadmapId");
  const where: Record<string, unknown> = { roadmap: { userId: session.userId } };
  if (roadmapId) where.roadmapId = roadmapId;
  const plans = await db.learningPlan.findMany({
    where: where as never,
    orderBy: [{ done: "asc" }, { title: "asc" }],
  });
  return NextResponse.json({ ok: true, data: plans });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = planSchema.safeParse(body);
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
  if (!roadmapId) {
    return NextResponse.json({ ok: false, error: "roadmapId is required" }, { status: 400 });
  }
  const plan = await db.learningPlan.create({
    data: { ...rest, roadmap: { connect: { id: roadmapId } } },
  });
  return NextResponse.json({ ok: true, data: plan }, { status: 201 });
}
