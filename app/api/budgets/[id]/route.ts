import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({
  category: z.string().min(1).optional(),
  monthlyLimit: z.number().positive("Monthly limit must be greater than 0").optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be YYYY-MM").optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const existing = await db.budget.findFirst({ where: { id: params.id, userId: session.userId } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Budget not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const budget = await db.budget.update({ where: { id: params.id }, data: parsed.data as never });
  return NextResponse.json({ ok: true, data: budget });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const result = await db.budget.deleteMany({
    where: { id: params.id, userId: session.userId },
  });
  if (result.count === 0) {
    return NextResponse.json({ ok: false, error: "Budget not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: { deleted: true } });
}
