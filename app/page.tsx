import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CalendarDays,
  Check,
  CheckSquare,
  Clock,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui";
import CompareTable from "@/components/landing/CompareTable";
import DashboardPreview from "@/components/landing/DashboardPreview";
import FaqAccordion from "@/components/landing/FaqAccordion";
import Reveal from "@/components/landing/Reveal";
import SiteFooter from "@/components/landing/SiteFooter";
import SiteHeader from "@/components/landing/SiteHeader";
import {
  aiSection,
  benefitsSection,
  compareContent,
  faqs,
  faqSection,
  features,
  featuresSection,
  finalCta,
  heroContent,
  howItWorksSection,
  pricingSection,
  testimonials,
  testimonialsSection,
  type FeatureIconName,
} from "@/lib/site/content.config";
import { getDemoData } from "@/lib/site/demo-data";
import { formatPrice, pricingConfig } from "@/lib/site/pricing.config";
import {
  buildMetadata,
  faqPageJsonLd,
  organizationJsonLd,
  softwareApplicationJsonLd,
  websiteJsonLd,
} from "@/lib/site/seo";
import { siteConfig } from "@/lib/site/site.config";
import JsonLd from "@/components/landing/JsonLd";

export const metadata = buildMetadata({
  title: siteConfig.name + " — Your Life, Organized",
  description: siteConfig.description,
  path: "/",
  verification: true,
});

const FEATURE_ICONS: Record<FeatureIconName, LucideIcon> = {
  CheckSquare,
  Wallet,
  FileText,
  Target,
  Briefcase,
  CalendarDays,
  BarChart3,
  Sparkles,
};

const BENEFIT_ICONS: Record<string, LucideIcon> = {
  Clock,
  Zap,
  ShieldCheck,
  Lock,
};

export default function LandingPage() {
  const demoData = getDemoData();

  return (
    <div className="min-h-screen bg-white text-lifeos-ink dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-lifeos-ink"
      >
        Skip to content
      </a>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={softwareApplicationJsonLd()} />
      <JsonLd data={faqPageJsonLd()} />
      <SiteHeader />

      <main id="main-content">
        {/* -------------------------------- Hero -------------------------------- */}
        <section className="relative overflow-hidden bg-gradient-to-b from-lifeos-mist via-white to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
          <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-lifeos-periwinkle/25 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-lifeos/20 bg-white px-4 py-1.5 text-xs font-semibold text-lifeos-deep shadow-sm dark:border-indigo-400/20 dark:bg-slate-900 dark:text-indigo-200">
                <Sparkles className="h-3.5 w-3.5 text-lifeos dark:text-indigo-300" aria-hidden="true" />
                {heroContent.badge}
              </span>
              <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
                {heroContent.titleStart}{" "}
                <span className="bg-gradient-to-r from-lifeos via-violet-700 to-violet-600 bg-clip-text text-transparent">
                  {heroContent.titleHighlight}
                </span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                {heroContent.subcopy}
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button href={heroContent.primaryCta.href} size="lg">
                  {heroContent.primaryCta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button href={heroContent.secondaryCta.href} size="lg" variant="outline">
                  {heroContent.secondaryCta.label}
                </Button>
              </div>
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{heroContent.microcopy}</p>
            </Reveal>
            <Reveal delay={0.15} className="mx-auto mt-12 max-w-5xl">
              <DashboardPreview data={demoData} />
            </Reveal>
          </div>
        </section>

        {/* ------------------------------ Features ------------------------------ */}
        <section id="features" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-lifeos dark:text-indigo-300">
                {featuresSection.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{featuresSection.title}</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">{featuresSection.intro}</p>
            </Reveal>
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f, i) => {
                const Icon = FEATURE_ICONS[f.icon];
                return (
                  <Reveal key={f.slug} delay={(i % 4) * 0.08} className="h-full">
                    <Link
                      href={`/features/${f.slug}`}
                      className="block h-full rounded-[20px] border border-black/[0.05] bg-white p-6 shadow-[0_1px_3px_rgba(13,13,24,0.05)] transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lifeos/10 text-lifeos dark:bg-indigo-950 dark:text-indigo-300">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {f.text}
                      </p>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------------------- How It Works ---------------------------- */}
        <section id="how-it-works" className="scroll-mt-20 bg-lifeos-mist py-20 sm:py-24 dark:bg-slate-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-lifeos dark:text-indigo-300">
                {howItWorksSection.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{howItWorksSection.title}</h2>
            </Reveal>
            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
              {howItWorksSection.steps.map((s, i) => (
                <Reveal
                  key={s.n}
                  delay={i * 0.1}
                  className="relative rounded-[20px] bg-white p-7 shadow-[0_1px_3px_rgba(13,13,24,0.06)] dark:bg-slate-900"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-lifeos to-violet-600 text-lg font-bold text-white">
                    {s.n}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* --------------------------- AI Assistant ----------------------------- */}
        <section className="py-20 sm:py-24" aria-labelledby="ai-assistant-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="overflow-hidden rounded-[28px] bg-gradient-to-br from-lifeos-deep via-lifeos to-violet-600 p-8 text-white shadow-lg sm:p-12">
              <div className="grid items-center gap-10 lg:grid-cols-2">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> {aiSection.eyebrow}
                  </span>
                  <h2 id="ai-assistant-heading" className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                    {aiSection.title}
                  </h2>
                  <p className="mt-3 leading-relaxed text-white/85">{aiSection.text}</p>
                </div>
                <div className="space-y-3">
                  {aiSection.exampleQuestions.map((q) => (
                    <div key={q} className="rounded-2xl bg-white/10 px-5 py-4 text-sm font-medium backdrop-blur-sm">
                      {q}
                    </div>
                  ))}
                  <div className="rounded-2xl bg-white px-5 py-4 text-sm leading-relaxed text-lifeos-ink shadow">
                    <span className="font-semibold text-lifeos-deep">LifeOS AI: </span>
                    {aiSection.exampleAnswer}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ------------------------------ Benefits ------------------------------ */}
        <section className="pb-20 sm:pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-lifeos dark:text-indigo-300">
                {benefitsSection.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{benefitsSection.title}</h2>
            </Reveal>
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {benefitsSection.benefits.map((b, i) => {
                const Icon = BENEFIT_ICONS[b.icon] ?? Sparkles;
                return (
                  <Reveal key={b.title} delay={i * 0.08}>
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lifeos/10 text-lifeos dark:bg-indigo-950 dark:text-indigo-300">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold">{b.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{b.text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ------------------------- Compare (placeholder) ------------------------- */}
        {compareContent.competitors.length > 0 ? (
          <section className="pb-20 sm:pb-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal className="mx-auto max-w-2xl text-center">
                <p className="text-sm font-semibold uppercase tracking-wider text-lifeos dark:text-indigo-300">
                  {compareContent.eyebrow}
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{compareContent.title}</h2>
              </Reveal>
              <CompareTable />
            </div>
          </section>
        ) : null}

        {/* ----------------------- Testimonials (placeholder) ----------------------- */}
        {testimonials.length > 0 ? (
          <section className="pb-20 sm:pb-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
                {testimonialsSection.title}
              </h2>
              <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
                {testimonials.map((t) => (
                  <figure
                    key={t.name}
                    className="rounded-[20px] border border-black/[0.05] bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <blockquote className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      “{t.quote}”
                    </blockquote>
                    <figcaption className="mt-4 text-sm font-semibold">
                      {t.name} <span className="font-normal text-slate-500">· {t.role}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* ------------------------------- Pricing ------------------------------ */}
        <section id="pricing" className="scroll-mt-20 bg-lifeos-mist py-20 sm:py-24 dark:bg-slate-900/50">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-lifeos dark:text-indigo-300">
                {pricingSection.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{pricingSection.title}</h2>
            </Reveal>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
              {pricingConfig.plans.map((plan, i) => {
                const isPro = plan.key === "pro";
                const price = formatPrice(plan.price, pricingConfig.currency);
                const card = (
                  <>
                    {plan.badge ? (
                      <span className="absolute -top-3.5 right-6 rounded-full bg-white px-3 py-1 text-xs font-bold text-lifeos-deep shadow">
                        {plan.badge}
                      </span>
                    ) : null}
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    <p className={`mt-1 text-sm ${isPro ? "text-white/80" : "text-slate-500 dark:text-slate-400"}`}>
                      {plan.blurb}
                    </p>
                    <p className="mt-5">
                      <span className="text-5xl font-bold tracking-tight">{price}</span>
                      <span className={`ml-1 text-sm ${isPro ? "text-white/80" : "text-slate-500"}`}>
                        / {plan.priceSuffix}
                      </span>
                    </p>
                    {isPro && !pricingConfig.trialAvailable ? (
                      <p className="mt-2 text-sm text-white/80">
                        {pricingConfig.trialDays}-day free trial coming soon.
                      </p>
                    ) : null}
                    {!isPro ? (
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Free forever — no credit card required.
                      </p>
                    ) : null}
                    <ul className="mt-6 space-y-3">
                      {plan.features.map((f) => (
                        <li
                          key={f}
                          className={`flex items-start gap-2.5 text-sm ${isPro ? "text-white/90" : "text-slate-700 dark:text-slate-200"}`}
                        >
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${isPro ? "text-emerald-300" : "text-emerald-500"}`}
                            aria-hidden="true"
                          />{" "}
                          {f}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-8">
                      <Button
                        href={plan.ctaHref}
                        variant={isPro ? "secondary" : "outline"}
                        size="lg"
                        className="w-full"
                      >
                        {plan.ctaLabel}
                      </Button>
                      {isPro && !pricingConfig.checkoutAvailable ? (
                        <p className="mt-3 text-center text-xs text-white/70">
                          Checkout coming soon — Stripe isn&apos;t connected yet, so Pro
                          upgrades open soon.
                        </p>
                      ) : null}
                    </div>
                  </>
                );
                return isPro ? (
                  <Reveal
                    key={plan.key}
                    delay={0.1}
                    className="relative rounded-[24px] bg-gradient-to-br from-lifeos-deep to-violet-600 p-8 text-white shadow-lg"
                  >
                    {card}
                  </Reveal>
                ) : (
                  <Reveal
                    key={plan.key}
                    className="rounded-[24px] border border-black/[0.05] bg-white p-8 shadow-[0_1px_3px_rgba(13,13,24,0.06)] dark:border-slate-800 dark:bg-slate-900"
                  >
                    {card}
                  </Reveal>
                );
              })}
            </div>
            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Prices in {pricingConfig.currency}, billed monthly.{" "}
              <Link href="/refund-policy" className="underline hover:text-lifeos-ink">
                Refund &amp; cancellation policy
              </Link>
            </p>
          </div>
        </section>

        {/* --------------------------------- FAQ -------------------------------- */}
        <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-lifeos dark:text-indigo-300">
                {faqSection.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{faqSection.title}</h2>
            </Reveal>
            <Reveal className="mt-10">
              <FaqAccordion items={faqs} />
            </Reveal>
          </div>
        </section>

        {/* --------------------------- Final CTA ------------------------ */}
        <section className="pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="rounded-[28px] bg-lifeos-ink px-8 py-14 text-center text-white dark:bg-slate-900">
              <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                {finalCta.title}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-white/70">{finalCta.text}</p>
              <div className="mt-7">
                <Button href={finalCta.cta.href} size="lg">
                  {finalCta.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
