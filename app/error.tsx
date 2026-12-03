"use client";

import { Button } from "@/components/ui";
import PublicPageShell from "@/components/landing/PublicPageShell";

/** App-level error boundary (must be a client component). */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PublicPageShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600 dark:text-slate-300">
          LifeOS hit an unexpected error while loading this page. Your data is safe — try again,
          or go back to the home page.
        </p>
        {error?.digest ? (
          <p className="mt-4 text-xs text-slate-400">Error reference: {error.digest}</p>
        ) : null}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            onClick={() => reset()}
          >
            Try again
          </Button>
          <Button href="/" variant="outline">
            Go to the home page
          </Button>
        </div>
      </div>
    </PublicPageShell>
  );
}
