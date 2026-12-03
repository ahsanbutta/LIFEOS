import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const skillSchema = z.object({
  name: z.string().min(1, "Name is required"),
  level: z.number().int().min(1).max(5),
  category: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const where: Record<string, unknown> = { userId: session.userId };
  if (category) where.category = category;
  const skills = await db.skill.findMany({
    where: where as never,
    orderBy: [{ level: "desc" }, { name: "asc" }],
  });
  return NextResponse.json({ ok: true, data: skills });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = skillSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const skill = await db.skill.create({
    data: { ...parsed.data, userId: session.userId } as never,
  });
  return NextResponse.json({ ok: true, data: skill }, { status: 201 });
}
