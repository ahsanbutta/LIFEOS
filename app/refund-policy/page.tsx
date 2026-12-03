import Link from "next/link";
import JsonLd from "@/components/landing/JsonLd";
import PublicPageShell from "@/components/landing/PublicPageShell";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/site/seo";

export const metadata = buildMetadata({
  title: "Refund & Cancellation Policy",
  description:
    "LifeOS refund and cancellation policy — no payments are taken yet, and what happens when paid billing opens.",
  path: "/refund-policy",
});

export default function RefundPolicyPage() {
  return (
    <PublicPageShell>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Refund Policy", path: "/refund-policy" },
        ])}
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-slate-500">
          Effective date: [PLACEHOLDER — effective date]
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-lifeos-ink sm:text-4xl">
          Refund Policy
        </h1>
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This is template legal text — have it reviewed by a lawyer before
          relying on it.
        </p>
        <p className="mt-6 text-base leading-relaxed text-slate-600">
          This policy explains refunds and cancellations for LifeOS Pro.
          Please read it together with the{" "}
          <Link href="/terms" className="font-medium text-lifeos-ink underline">
            Terms of Service
          </Link>
          .
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          No payments are taken today
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Stripe is not connected to LifeOS, so no payments are processed
          and no charges exist today. Checkout returns an honest error
          instead of taking a payment. That means there is currently
          nothing to refund and nothing to cancel — every account is on
          the Free plan.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Once paid billing opens
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          When paid billing opens, Pro will cost $9/month, billed through
          Stripe. The terms below will apply from that point, and this page
          will be updated with the exact launch date and any final details.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Cancellation
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          You will be able to cancel Pro at any time by switching back to
          the Free plan from Billing. Cancellation takes effect at the end
          of the paid period you have already paid for, and your data stays
          intact — switching to Free does not delete your tasks, notes,
          documents or other content (subject to the Free plan’s storage
          limit).
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Refunds
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          If you cancel within [PLACEHOLDER — refund window, e.g. 14 days]
          of your first Pro payment and have not used Pro, you may request a
          full refund of that payment. After that window, payments are
          generally non-refundable, but we will consider refund requests
          for billing errors (for example a duplicate charge) on a
          case-by-case basis. Approved refunds will be returned to the
          original payment method.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          How to request a refund or cancel
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          To cancel, switch to Free from Billing in the app. To request a
          refund, contact us at [PLACEHOLDER — contact email] with the email
          address on your account and the date of the payment. We will
          confirm receipt and aim to respond within [PLACEHOLDER — response
          time, e.g. 5 business days].
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Contact
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Questions about billing, refunds or cancellations? Contact us at
          [PLACEHOLDER — contact email]. Our postal address is
          [PLACEHOLDER — address].
        </p>
      </div>
    </PublicPageShell>
  );
}
