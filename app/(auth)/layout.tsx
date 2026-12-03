import type { Metadata } from "next";
import { siteConfig } from "@/lib/site/site.config";

/**
 * Auth pages (login / signup / forgot-password / reset-password /
 * verify-email). Server component group layout: keeps these pages out of
 * search results.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
