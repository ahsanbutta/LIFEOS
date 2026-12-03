import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function requireAdmin() {
  const session = await getSession();
  if (!session?.userId) {
    return { session: null, error: NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 }) };
  }
  if (session.role !== "admin") {
    return { session: null, error: NextResponse.json({ ok: false, error: "Forbidden — admin only" }, { status: 403 }) };
  }
  return { session, error: null };
}

const patchSchema = z
  .object({
    role: z.enum(["user", "admin"]).optional(),
    plan: z.enum(["free", "pro"]).optional(),
  })
  .refine((d) => d.role !== undefined || d.plan !== undefined, {
    message: "Provide role and/or plan to update",
  });

/** PATCH /api/admin/users/[id] — change role / plan. Admin only. */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }

  const existing = await prisma.user.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
  }

  const user = await prisma.user.update({
    where: { id: params.id },
    data: parsed.data,
    select: { id: true, email: true, name: true, role: true, plan: true, createdAt: true },
  });

  return NextResponse.json({ ok: true, data: user });
}

/** DELETE /api/admin/users/[id] — delete user (related rows cascade per schema). Admin only. */
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  if (session?.userId === params.id) {
    return NextResponse.json(
      { ok: false, error: "You cannot delete your own admin account" },
      { status: 400 },
    );
  }

  const existing = await prisma.user.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
  }

  await prisma.user.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true, data: { deletedId: params.id } });
}
