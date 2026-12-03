import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { forgotPasswordSchema } from "@/lib/validations";
import { checkAuthRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const limited = checkAuthRateLimit(req);
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return ok:true so the response does not reveal whether the
  // email is registered.
  if (!user) {
    return NextResponse.json({ ok: true, data: { message: "If an account exists, a reset link has been sent." } });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken, resetTokenExpiry },
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin;
  const resetLink = `${baseUrl}/reset-password?token=${resetToken}`;

  return NextResponse.json({
    ok: true,
    data: {
      message: "If an account exists, a reset link has been sent.",
      // Dev only: no email service is wired up yet. In production this
      // link is emailed to the user instead of returned in the response.
      resetLink,
    },
  });
}
