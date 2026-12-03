import JsonLd from "@/components/landing/JsonLd";
import PublicPageShell from "@/components/landing/PublicPageShell";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/site/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How LifeOS collects, uses, stores and protects your data.",
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
  return (
    <PublicPageShell>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ])}
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-slate-500">
          Effective date: [PLACEHOLDER — effective date]
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-lifeos-ink sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This is template legal text — have it reviewed by a lawyer before
          relying on it.
        </p>
        <p className="mt-6 text-base leading-relaxed text-slate-600">
          This Privacy Policy explains how [PLACEHOLDER — legal name of the
          company or individual operating LifeOS] (“LifeOS”, “we”, “us”)
          collects, uses, stores and protects your data when you use LifeOS,
          a personal life-management app for tasks, finances, documents,
          goals, career tracking and an AI assistant.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          What data we collect
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-600">
          <li>
            <strong className="font-medium text-lifeos-ink">Account data:</strong>{" "}
            your name and email address, and a bcrypt-hashed password. We
            never store your password in plain text.
          </li>
          <li>
            <strong className="font-medium text-lifeos-ink">
              Content you add:
            </strong>{" "}
            tasks, calendar events, goals, habits, finance entries, career
            records and notes you create in the app.
          </li>
          <li>
            <strong className="font-medium text-lifeos-ink">Documents:</strong>{" "}
            files you upload, stored under{" "}
            <code className="rounded bg-lifeos-mist px-1 py-0.5 text-sm">
              uploads/&lt;your user id&gt;
            </code>
            .
          </li>
          <li>
            <strong className="font-medium text-lifeos-ink">
              Usage data:
            </strong>{" "}
            basic records needed to run the service, such as how many AI
            assistant messages you have sent today (used to enforce plan
            limits).
          </li>
        </ul>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          We do not collect data from third-party trackers, and we do not run
          advertising on LifeOS.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          How we use it
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          We use your data only to provide and improve LifeOS: to run your
          account, show you your own tasks, finances, documents and goals,
          enforce plan limits, keep the service secure, and respond if you
          contact us. We do not sell your data, and we do not share it with
          advertisers.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          AI processing
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          The LifeOS AI assistant can answer questions about your tasks,
          goals and finances. When the service is configured with an OpenAI
          API key, it sends a summary of the relevant data to OpenAI to
          generate a reply. When no OpenAI key is configured, a built-in
          rule engine answers instead and no data is sent to OpenAI. We do
          not train models on your private notes or other personal content.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Data storage &amp; security
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-600">
          <li>
            Data is stored in a SQLite database. On the hosted deployment it
            lives on Vercel’s ephemeral filesystem (/tmp), which resets on
            cold starts — so hosted data may be lost when the service
            restarts. A move to PostgreSQL is planned for production.
          </li>
          <li>Passwords are hashed with bcrypt.</li>
          <li>
            Sessions use httpOnly JWT cookies, so session tokens are not
            accessible to JavaScript in your browser.
          </li>
          <li>
            Uploaded documents are stored per user and are only accessible
            from your own account.
          </li>
        </ul>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          No security measure is perfect. If you believe your account has
          been compromised, change your password and contact us right away.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Cookies &amp; tracking
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          LifeOS uses only the cookies needed to keep you signed in (the
          session cookie described above). No analytics or tracking scripts
          are loaded today, and no advertising cookies are used.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Your rights
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          You can view, edit and delete the individual items you add — tasks,
          notes, finance entries, documents and more — from inside the app at
          any time. Full account export and full account deletion are coming
          soon; until then, contact us at the address below and we will help
          with export or deletion requests manually.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Data retention
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          We keep your data for as long as your account is active. When you
          delete an item, it is removed from the app. Because hosted data
          lives on ephemeral storage (see “Data storage &amp; security”),
          data may also be lost when the service restarts. Once PostgreSQL
          is in place for production, retention will follow the schedule
          stated in a future update to this policy.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Changes to this policy
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          We may update this policy from time to time, for example when
          billing, email or production storage changes. We will update the
          effective date above when we do, and we will highlight material
          changes in the app where practical.
        </p>

        <h2 className="mt-10 text-xl font-semibold text-lifeos-ink">
          Contact
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          If you have questions about this policy or your data, contact us
          at [PLACEHOLDER — contact email]. Our postal address is
          [PLACEHOLDER — address]. This policy is governed by the laws of
          [PLACEHOLDER — jurisdiction / governing law].
        </p>
      </div>
    </PublicPageShell>
  );
}
