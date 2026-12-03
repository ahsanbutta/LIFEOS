// LifeOS — SEO helpers: metadata builder + structured data (JSON-LD).
// Every public page builds its metadata through buildMetadata() so titles,
// descriptions, canonicals and social tags stay consistent.

import type { Metadata } from "next";
import { faqs } from "./content.config";
import { pricingConfig } from "./pricing.config";
import { siteConfig } from "./site.config";

export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.baseUrl).toString();
}

export type PageSeo = {
  /** Page title WITHOUT the site name (the helper appends "| LifeOS"). */
  title: string;
  description: string;
  /** Path starting with "/", e.g. "/privacy". Used for the canonical URL. */
  path: string;
  /** Set for authenticated pages and /login, /signup. */
  noindex?: boolean;
  /** Include the Google Search Console verification meta tag (home only). */
  verification?: boolean;
};

export function buildMetadata({ title, description, path, noindex, verification }: PageSeo): Metadata {
  const url = absoluteUrl(path);
  // Titles that already contain the site name are used as-is (e.g. the home
  // page "LifeOS — Your Life, Organized"); others get "| LifeOS" appended.
  const fullTitle = title.includes(siteConfig.name) ? title : `${title} | ${siteConfig.name}`;
  const ogImage = absoluteUrl(siteConfig.ogImage);
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(siteConfig.baseUrl),
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${siteConfig.name} — ${siteConfig.tagline}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    ...(verification && googleVerification
      ? { verification: { google: googleVerification } }
      : {}),
  };
}

// ---------------------------------------------------------------------------
// Structured data (JSON-LD). Render with <JsonLd data={...} />.
// ---------------------------------------------------------------------------

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.baseUrl,
    logo: absoluteUrl("/icon.svg"),
    ...(siteConfig.socials.length > 0
      ? { sameAs: siteConfig.socials.map((s) => s.href) }
      : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.baseUrl,
  };
}

export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteConfig.name,
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    url: siteConfig.baseUrl,
    description: siteConfig.description,
    offers: pricingConfig.plans.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      price: plan.price,
      priceCurrency: pricingConfig.currency,
    })),
  };
}

export function faqPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
