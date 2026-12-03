import Link from "next/link";
import { ArrowRight, Check, ChevronRight } from "lucide-react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Button } from "@/components/ui";
import JsonLd from "@/components/landing/JsonLd";
import PublicPageShell from "@/components/landing/PublicPageShell";
import Reveal from "@/components/landing/Reveal";
import { features } from "@/lib/site/content.config";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/site/seo";

export function generateStaticParams() {
  return features.map((f) => ({ slug: f.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const feature = features.find((f) => f.slug === params.slug);
  if (!feature) return buildMetadata({ title: "Feature not found", description: "This LifeOS feature page does not exist.", path: "/features" });
  return buildMetadata({
    title: `${feature.title} — Features`,
    description: feature.text,
    path: `/features/${feature.slug}`,
  });
}

export default function FeaturePage({ params }: { params: { slug: string } }) {
  const feature = features.find((f) => f.slug === params.slug);
  if (!feature) notFound();

  const others = features.filter((f) => f.slug !== feature.slug);
  const index = features.findIndex((f) => f.slug === feature.slug);
  const prev = features[(index - 1 + features.length) % features.length];
  const next = features[(index + 1) % features.length];

  return (
    <PublicPageShell>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Features", path: "/#features" },
          { name: feature.title, path: `/features/${feature.slug}` },
        ])}
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
            <li>
              <Link href="/" className="hover:text-lifeos-ink dark:hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-4 w-4" />
            </li>
            <li>
              <a href="/#features" className="hover:text-lifeos-ink dark:hover:text-white">
                Features
              </a>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-4 w-4" />
            </li>
            <li aria-current="page" className="font-medium text-lifeos-ink dark:text-white">
              {feature.title}
            </li>
          </ol>
        </nav>

        <Reveal>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">{feature.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">{feature.intro}</p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10">
          <h2 className="text-xl font-semibold">What you get</h2>
          <ul className="mt-4 space-y-3">
            {feature.benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-slate-700 dark:text-slate-200">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true" /> {b}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.15} className="mt-12 rounded-[24px] bg-lifeos-mist p-8 text-center dark:bg-slate-900">
          <h2 className="text-2xl font-bold tracking-tight">Try {feature.title} in LifeOS</h2>
          <p className="mx-auto mt-2 max-w-md text-slate-600 dark:text-slate-300">
            Free forever — no credit card required. Your {feature.title.toLowerCase()} live next to
            everything else in one calm place.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button href="/signup" size="lg">
              Get Started Free <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/#pricing" size="lg" variant="outline">
              See pricing
            </Button>
          </div>
        </Reveal>

        <div className="mt-12">
          <h2 className="text-xl font-semibold">Explore other modules</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/features/${o.slug}`}
                className="rounded-2xl border border-black/[0.05] bg-white p-4 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="font-semibold">{o.title}</span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">{o.text}</span>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
            Questions? Read the{" "}
            <Link href="/#faq" className="underline hover:text-lifeos-ink">
              frequently asked questions
            </Link>
            , or{" "}
            <Link href="/contact" className="underline hover:text-lifeos-ink">
              contact us
            </Link>
            .
          </p>
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
            {prev.title} ← {feature.title} → {next.title}:{" "}
            <Link href={`/features/${prev.slug}`} className="underline hover:text-lifeos-ink">
              {prev.title}
            </Link>{" "}
            ·{" "}
            <Link href={`/features/${next.slug}`} className="underline hover:text-lifeos-ink">
              {next.title}
            </Link>
          </p>
        </div>
      </div>
    </PublicPageShell>
  );
}
