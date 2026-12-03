// LifeOS billing / plans.
//
// Plans are the single source of truth for limits. Stripe is intentionally
// NOT faked: checkout returns an honest "not configured / not wired" error
// until real Stripe keys + a live price are in place.

export type PlanKey = "free" | "pro";

export interface Plan {
  name: string;
  price: number; // USD / month
  aiMessagesPerDay: number; // Infinity = unlimited
  storageMB: number;
  features: string[];
}

export const PLANS: Record<PlanKey, Plan> = {
  free: {
    name: "Free",
    price: 0,
    aiMessagesPerDay: 10,
    storageMB: 100,
    features: [
      "Tasks, notes & calendar",
      "Habit & goal tracking",
      "10 AI assistant messages per day",
      "100 MB document storage",
      "Basic finance tracking",
    ],
  },
  pro: {
    name: "Pro",
    price: 9,
    aiMessagesPerDay: Infinity,
    storageMB: 5120,
    features: [
      "Everything in Free",
      "Unlimited AI assistant messages",
      "5 GB document storage",
      "Advanced finance insights & reports",
      "Priority support",
    ],
  },
};

/** Resolve the plan for a user object (expects a `plan` field of 'free' | 'pro'). */
export function getPlan(user: { plan?: string | null } | null | undefined): Plan {
  return user?.plan === "pro" ? PLANS.pro : PLANS.free;
}

export function getPlanKey(user: { plan?: string | null } | null | undefined): PlanKey {
  return user?.plan === "pro" ? "pro" : "free";
}

/** True when the user may send one more AI message today. */
export function canUseAI(
  user: { plan?: string | null } | null | undefined,
  countToday: number,
): boolean {
  const plan = getPlan(user);
  if (!Number.isFinite(plan.aiMessagesPerDay)) return true;
  return countToday < plan.aiMessagesPerDay;
}

/** True only when Stripe credentials are present in the environment.
 *  Variable names match .env.example (workstream A): STRIPE_SECRET_KEY +
 *  STRIPE_PUBLISHABLE_KEY. */
export const STRIPE_CONFIGURED: boolean = Boolean(
  process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PUBLISHABLE_KEY,
);
