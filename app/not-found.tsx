import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui";
import PublicPageShell from "@/components/landing/PublicPageShell";
import { buildMetadata } from "@/lib/site/seo";

export const metadata: Metadata = buildMetadata({
  title: "Page not found",
  description: "The page you were looking for does not exist on LifeOS.",
  path: "/404",
});

export default function NotFound() {
  return (
    <PublicPageShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <p className="text-6xl font-bold tracking-tight text-lifeos">404</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600 dark:text-slate-300">
          The page you were looking for doesn&apos;t exist or was moved. Check the address, or
          head back to the start.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button href="/">Go to the home page</Button>
          <Button href="/contact" variant="outline">
            Contact support
          </Button>
        </div>
        <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">
          Looking for a feature?{" "}
          <Link href="/#features" className="underline hover:text-lifeos-ink">
            See all features
          </Link>
        </p>
      </div>
    </PublicPageShell>
  );
}
