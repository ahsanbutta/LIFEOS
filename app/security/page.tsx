import Link from "next/link";
import PublicPageShell from "@/components/landing/PublicPageShell";
import JsonLd from "@/components/landing/JsonLd";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/site/seo";
import { siteConfig } from "@/lib/site/site.config";

export const metadata = buildMetadata({
  title: "Security",
  description:
    "How LifeOS protects your data: bcrypt password hashing, httpOnly JWT sessions, protected routes, rate limiting, and the honest limits of the current setup.",
  path: "/security",
});

export default function SecurityPage() {
  return (
    <PublicPageShell>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Security", path: "/security" },
        ])}
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Security</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          This page describes how LifeOS protects your data — what is in place today, and the
          limits of the current setup. Nothing here is a promise about the future; it reflects
          how the app actually works right now.
        </p>

        <section aria-labelledby="how-your-data-is-stored" className="mt-12">
          <h2 id="how-your-data-is-stored" className="text-2xl font-bold tracking-tight">
            How your data is stored
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            Your data is stored in a SQLite database. When you run LifeOS locally, the database
            lives on your own machine. On the hosted deployment, the database is copied to
            Vercel&apos;s ephemeral <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm dark:bg-slate-800">/tmp</code>{" "}
            directory, which resets on cold starts — so data on the live demo can disappear
            between visits. PostgreSQL is planned for production so data persists properly.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            Documents you upload are stored on the server under{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm dark:bg-slate-800">
              uploads/&lt;your user id&gt;/
            </code>
            , so each user&apos;s files are kept in their own folder.
          </p>
        </section>

        <section aria-labelledby="encryption-and-sessions" className="mt-12">
          <h2 id="encryption-and-sessions" className="text-2xl font-bold tracking-tight">
            Encryption &amp; sessions
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-slate-600 dark:text-slate-300">
            <li>
              Passwords are hashed with bcrypt (12 rounds) before they are stored. Your plain
              password is never saved.
            </li>
            <li>
              Sign-in sessions use a signed JWT stored in an httpOnly cookie, so JavaScript in
              the browser cannot read it. Sessions last 7 days.
            </li>
            <li>
              The session cookie uses SameSite Lax, and is marked Secure in production, so it is
              only sent over HTTPS.
            </li>
          </ul>
        </section>

        <section aria-labelledby="access-control" className="mt-12">
          <h2 id="access-control" className="text-2xl font-bold tracking-tight">
            Access control
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            Authenticated pages — the dashboard, tasks, finance, documents, goals, career,
            calendar, reports, notifications, assistant, billing, profile, and admin areas — are
            protected by middleware. If you are not signed in with a valid session, you are
            redirected to the login page.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            Sign-in, sign-up, and password-reset endpoints are rate-limited: at most 10 attempts
            per 10 minutes per IP address.
          </p>
        </section>

        <section aria-labelledby="what-we-dont-do" className="mt-12">
          <h2 id="what-we-dont-do" className="text-2xl font-bold tracking-tight">
            What we don&apos;t do
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-slate-600 dark:text-slate-300">
            <li>LifeOS shows no ads and does not sell your data.</li>
            <li>No analytics or tracking scripts are loaded by the app.</li>
            <li>The app sends no email today — there is no email service wired up yet.</li>
          </ul>
        </section>

        <section aria-labelledby="honest-limits" className="mt-12">
          <h2 id="honest-limits" className="text-2xl font-bold tracking-tight">
            Honest limits
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-slate-600 dark:text-slate-300">
            <li>
              Rate limiting is in-memory, so it does not survive a server restart and does not
              work across multiple server instances.
            </li>
            <li>
              The demo account (<code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm dark:bg-slate-800">demo@lifeos.app</code>)
              has public credentials that anyone can use. Never put real private data in the demo
              account.
            </li>
            <li>
              Because no email service is wired up yet, email verification and password-reset
              links are returned in API responses rather than emailed to you. Anyone who can see
              that response can use the link, so treat those links as private.
            </li>
          </ul>
        </section>

        <section aria-labelledby="data-export-and-deletion" className="mt-12">
          <h2 id="data-export-and-deletion" className="text-2xl font-bold tracking-tight">
            Data export &amp; deletion
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            You can delete individual items — tasks, transactions, documents, goals, and more —
            from inside the app today. A full data export and full account deletion are coming
            soon; until then, if you need your data removed, contact us using the details below.
          </p>
        </section>

        <section aria-labelledby="report-a-security-issue" className="mt-12">
          <h2 id="report-a-security-issue" className="text-2xl font-bold tracking-tight">
            How to report a security issue
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            If you find a security problem in LifeOS, please tell us right away so it can be
            fixed. You can use the{" "}
            <Link href="/contact" className="font-medium text-lifeos underline underline-offset-2">
              contact form
            </Link>{" "}
            or email us directly at{" "}
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className="font-medium text-lifeos underline underline-offset-2"
            >
              {siteConfig.supportEmail}
            </a>
            . Please include as much detail as you can about what you found.
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
