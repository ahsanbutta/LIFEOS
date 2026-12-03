import JsonLd from "@/components/landing/JsonLd";
import PublicPageShell from "@/components/landing/PublicPageShell";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/site/seo";

export const metadata = buildMetadata({
  title: "Terms of Service",
  description:
    "The terms that govern your use of LifeOS, its Free and Pro plans, and your content.",
  path: "/terms",
});

export default function TermsOfServicePage() {
  return (
    <PublicPageShell>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms of Service", path: "/terms" },
        ])}
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-slate-500">
          Effective date: [PLACEHOLDER — effective date]
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-lifeos-ink sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This is template legal text — have it reviewed by a lawyer before
          relying on it.
        </p>
        <p className="mt-6 text-base leading-relaxed text-slate-600">
          These Terms of Service (“Terms”) govern your use of LifeOS, a
          personal life-management app operated by [PLACEHOLDER — legal name
          of the company or individual operating LifeOS] (“LifeOS”, “we”,
          “us”). By creating an account or using the service, you agree to
          these Terms.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Acceptance
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          If you do not agree to these Terms, do not use LifeOS. If you are
          using LifeOS on behalf of an organisation, you confirm you have
          the authority to accept these Terms for it.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          The service
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          LifeOS helps you organise tasks, finances, documents, goals,
          career progress and your calendar, with an AI assistant. LifeOS is
          offered on two plans:
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-600">
          <li>
            <strong className="font-medium text-lifeos-ink">Free — $0/month:</strong>{" "}
            tasks and calendar, habit and goal tracking, 10 AI assistant
            messages per day, 100 MB document storage and basic finance
            tracking.
          </li>
          <li>
            <strong className="font-medium text-lifeos-ink">Pro — $9/month:</strong>{" "}
            everything in Free, unlimited AI assistant messages, 5 GB
            document storage, advanced finance insights and reports, and
            priority support.
          </li>
        </ul>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Paid checkout is not live yet: Stripe is not connected, so no
          payments are taken today and the Pro plan cannot currently be
          purchased. The Pro features listed above describe the plan as
          designed, not a service you can buy today. See the Refund &amp;
          Cancellation Policy for what happens once paid billing opens.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Accounts &amp; security
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          You are responsible for keeping your login credentials safe and for
          everything done under your account. Do not share your password, and
          tell us promptly if you suspect unauthorised access.
        </p>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          LifeOS offers a public demo account so anyone can try the app.
          The demo account is shared and its contents are visible to other
          visitors — do not put real private data in it.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Acceptable use
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          You agree not to use LifeOS to break the law, infringe anyone’s
          rights, upload harmful or unlawful material, attempt to access
          other users’ accounts or data, or interfere with the service’s
          operation. We may suspend or close accounts that violate these
          Terms.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Your content &amp; ownership
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          You own the content you add to LifeOS — your tasks, notes,
          documents and other entries. You give us only the permission
          needed to store and display that content to you as part of the
          service. We do not sell your content, use it for advertising, or
          train models on it.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Availability
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          LifeOS is provided as a preview service. We aim to keep it
          available, but we do not guarantee uninterrupted access. Data on
          the hosted deployment is stored on Vercel’s ephemeral filesystem
          (/tmp) and may reset on cold starts until PostgreSQL is in place
          for production, so keep your own copies of anything important.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Limitation of liability
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          LifeOS is provided “as is”, without warranties of any kind. To the
          maximum extent permitted by law, we are not liable for any loss of
          data, loss of profits, or indirect or consequential loss arising
          from your use of the service. Nothing in these Terms limits
          liability that cannot be limited by law.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Changes
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          We may update these Terms from time to time, for example when paid
          billing, email or production storage changes. We will update the
          effective date above when we do. Continued use of LifeOS after a
          change means you accept the updated Terms.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Governing law
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          These Terms are governed by the laws of [PLACEHOLDER — jurisdiction
          / governing law]. Any disputes will be handled in the courts of
          [PLACEHOLDER — jurisdiction].
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Contact
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Questions about these Terms? Contact us at [PLACEHOLDER — contact
          email], or by post at [PLACEHOLDER — address].
        </p>
      </div>
    </PublicPageShell>
  );
}
