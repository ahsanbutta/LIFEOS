import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { STRIPE_CONFIGURED } from "@/lib/billing";

const bodySchema = z.object({
  plan: z.literal("pro"),
});

/** POST /api/billing/checkout — start a Pro upgrade.
 *
 *  Honest stub: no payment is ever faked. Without Stripe keys the route
 *  says so; with keys it still refuses until STRIPE_PRICE_PRO is set and a
 *  real checkout session is implemented. */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.userId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "plan must be 'pro'" }, { status: 400 });
  }

  if (!STRIPE_CONFIGURED) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Stripe not configured — set STRIPE_SECRET_KEY and STRIPE_PUBLISHABLE_KEY to enable checkout.",
        stripeConfigured: false,
      },
      { status: 503 },
    );
  }

  if (!process.env.STRIPE_PRICE_PRO) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Stripe checkout not yet wired to a live price — set STRIPE_PRICE_PRO and implement checkout session",
        stripeConfigured: true,
      },
      { status: 501 },
    );
  }

  // STRIPE_PRICE_PRO is set but no checkout-session code exists yet.
  return NextResponse.json(
    {
      ok: false,
      error:
        "Stripe checkout not yet wired to a live price — set STRIPE_PRICE_PRO and implement checkout session",
      stripeConfigured: true,
    },
    { status: 501 },
  );
}
