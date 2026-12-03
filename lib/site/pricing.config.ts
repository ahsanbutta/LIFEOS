// LifeOS — pricing configuration.
//
// Single source of truth for plan PRICES, FEATURES and LIMITS is
// lib/billing.ts (PLANS) — the billing page and /api/billing read the same
// object, so the landing page can never drift from what the app enforces.
// This file only adds presentation: blurbs, badges, CTA labels/links and
// the trial/checkout availability flags.

import { PLANS, type PlanKey } from "@/lib/billing";

export const pricingConfig = {
  /** ISO 4217 currency code — change here to localize prices later. */
  currency: "USD",
  /** Billing interval shown under each price. */
  interval: "month",
  /** Free-trial length in days. `trialAvailable: false` because no trial
   *  logic exists in the product yet (no trialEndsAt field, no checkout).
   *  The UI must say "coming soon", never promise a working trial. */
  trialDays: 14,
  trialAvailable: false,
  /** False until Stripe is connected (checkout currently returns 503). */
  checkoutAvailable: false,
  plans: [
    {
      key: "free" as PlanKey,
      name: PLANS.free.name,
      price: PLANS.free.price,
      priceSuffix: "forever",
      blurb: "Everything you need to get organized.",
      badge: undefined,
      ctaLabel: "Get Started Free",
      ctaHref: "/signup",
      features: PLANS.free.features,
    },
    {
      key: "pro" as PlanKey,
      name: PLANS.pro.name,
      price: PLANS.pro.price,
      priceSuffix: "month",
      blurb: "The full LifeOS, with AI doing the heavy lifting.",
      badge: "Most Popular",
      ctaLabel: "Upgrade to Pro",
      ctaHref: "/signup",
      features: PLANS.pro.features,
    },
  ],
} as const;

/** Format a plan price with the configured currency, no cents ($0, $9). */
export function formatPrice(price: number, currency: string = pricingConfig.currency): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export type PricingPlan = (typeof pricingConfig.plans)[number];
