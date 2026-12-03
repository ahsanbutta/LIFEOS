import Link from "next/link";
import PublicPageShell from "@/components/landing/PublicPageShell";
import JsonLd from "@/components/landing/JsonLd";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/site/seo";

export const metadata = buildMetadata({
  title: "About LifeOS",
  description:
    "LifeOS is an independent all-in-one life-management platform by Muhammad Ahsan — tasks, finance, documents, goals, career, calendar and an AI assistant.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <PublicPageShell>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">About LifeOS</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          LifeOS is one calm place for every part of your life — your tasks, your money, your
          documents, your goals, your career, and your calendar, together with an AI assistant
          that helps you make sense of it all.
        </p>

        <section aria-labelledby="what-lifeos-is" className="mt-12">
          <h2 id="what-lifeos-is" className="text-2xl font-bold tracking-tight">
            What LifeOS is
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            LifeOS is an all-in-one life-management platform. Instead of juggling a separate app
            for every part of your life, you manage it all in one place:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 leading-relaxed text-slate-600 dark:text-slate-300">
            <li>Tasks — plan your day and keep track of what needs doing.</li>
            <li>Finance — follow your income, spending, and budgets.</li>
            <li>Documents — keep important files organised and easy to find.</li>
            <li>Goals — set goals and track your progress towards them.</li>
            <li>Career — plan your next step and keep your work history in order.</li>
            <li>Calendar — see your schedule alongside everything else.</li>
            <li>Reports — review how your time and money are actually going.</li>
            <li>AI assistant — ask questions and get help across your data.</li>
          </ul>
        </section>

        <section aria-labelledby="why-it-exists" className="mt-12">
          <h2 id="why-it-exists" className="text-2xl font-bold tracking-tight">
            Why it exists
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            Life gets scattered across apps, notebooks, and inboxes, and the important things
            slip through the cracks. LifeOS exists to bring it back together — one calm place
            where you can see where you stand and decide what matters next.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            The guiding idea is simple: progress over perfection. LifeOS is built for steady,
            realistic progress — small steps, tracked honestly — not for chasing a perfect system.
          </p>
        </section>

        <section aria-labelledby="who-builds-it" className="mt-12">
          <h2 id="who-builds-it" className="text-2xl font-bold tracking-tight">
            Who builds it
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            LifeOS is an independent project by Muhammad Ahsan, a full-stack developer based in
            Lahore, Pakistan. It is built and maintained by him as a personal project.
          </p>
          {/* [PLACEHOLDER] Owner: add a photo and a short bio here, or company details if LifeOS becomes a registered company. */}
        </section>

        <section aria-labelledby="what-it-is-not" className="mt-12">
          <h2 id="what-it-is-not" className="text-2xl font-bold tracking-tight">
            What LifeOS is not
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            LifeOS shows no ads and does not sell your data. Your information stays yours — it
            exists to help you run your life, not to be sold to anyone else. See the{" "}
            <Link href="/privacy" className="font-medium text-lifeos underline underline-offset-2">
              Privacy Policy
            </Link>{" "}
            for the details.
          </p>
        </section>

        <section aria-labelledby="get-in-touch" className="mt-12">
          <h2 id="get-in-touch" className="text-2xl font-bold tracking-tight">
            Get in touch
          </h2>
          <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
            Questions, feedback, or just want to say hello? Head to the{" "}
            <Link href="/contact" className="font-medium text-lifeos underline underline-offset-2">
              contact page
            </Link>{" "}
            — every message is read.
          </p>
        </section>
      </div>
    </PublicPageShell>
  );
}
