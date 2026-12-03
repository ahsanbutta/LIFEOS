import type { ReactNode } from "react";
import SiteFooter from "@/components/landing/SiteFooter";
import SiteHeader from "@/components/landing/SiteHeader";

/**
 * Shared shell for public (non-landing) pages: header, <main> landmark and
 * footer. Content pages render their own hero/H1 inside <main>.
 */
export default function PublicPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-lifeos-ink dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-lifeos-ink"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
    </div>
  );
}
