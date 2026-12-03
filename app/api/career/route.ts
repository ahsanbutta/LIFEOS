import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const roadmapSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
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
  const roadmaps = await db.roadmap.findMany({
    where: where as never,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ ok: true, data: roadmaps });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = roadmapSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const roadmap = await db.roadmap.create({
    data: { ...parsed.data, userId: session.userId } as never,
  });
  return NextResponse.json({ ok: true, data: roadmap }, { status: 201 });
}
