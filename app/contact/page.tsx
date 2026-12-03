import PublicPageShell from "@/components/landing/PublicPageShell";
import JsonLd from "@/components/landing/JsonLd";
import ContactForm from "@/components/landing/ContactForm";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/site/seo";
import { siteConfig } from "@/lib/site/site.config";

export const metadata = buildMetadata({
  title: "Contact",
  description:
    "Get in touch with the LifeOS team — send a message through the contact form or email support@lifeos.app directly. We read every message.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PublicPageShell>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Contact</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          Questions, feedback, or a problem with LifeOS? Send us a message using the form below,
          or email us directly at{" "}
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="font-medium text-lifeos underline underline-offset-2"
          >
            {siteConfig.supportEmail}
          </a>
          . Every message is read.
        </p>

        <div className="mt-10">
          <ContactForm />
        </div>
      </div>
    </PublicPageShell>
  );
}
