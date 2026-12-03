import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { z } from "zod";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  start: z.string().optional(),
  end: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  type: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const existing = await db.calendarEvent.findFirst({
    where: { id: params.id, userId: session.userId },
  });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Event not found" }, { status: 404 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { start, end, ...rest } = parsed.data;
  const data: Record<string, unknown> = { ...rest };
  if (start !== undefined) data.start = new Date(start);
  if (end !== undefined) data.end = end ? new Date(end) : null;
  const event = await db.calendarEvent.update({ where: { id: params.id }, data: data as never });
  return NextResponse.json({ ok: true, data: event });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const result = await db.calendarEvent.deleteMany({
    where: { id: params.id, userId: session.userId },
  });
  if (result.count === 0) {
    return NextResponse.json({ ok: false, error: "Event not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: { deleted: true } });
}
