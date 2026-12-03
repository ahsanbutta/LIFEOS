import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { signupSchema } from "@/lib/validations";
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

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return NextResponse.json({ ok: false, error: "An account with this email already exists" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const verificationToken = crypto.randomBytes(32).toString("hex");

  const user = await prisma.user.create({
    data: { name, email: normalizedEmail, passwordHash, verificationToken },
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin;
  const verifyLink = `${baseUrl}/verify-email?token=${verificationToken}`;

  return NextResponse.json(
    {
      ok: true,
      data: {
        user: { id: user.id, email: user.email, name: user.name },
        // Dev only: no email service is wired up yet. In production this
        // link is emailed to the user instead of returned in the response.
        verifyLink,
      },
    },
    { status: 201 }
  );
}
