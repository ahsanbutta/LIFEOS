import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Analytics from "@/components/landing/Analytics";
import { buildMetadata } from "@/lib/site/seo";
import { siteConfig } from "@/lib/site/site.config";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  ...buildMetadata({
    title: siteConfig.name + " — Your Life, Organized",
    description: siteConfig.description,
    path: "/",
  }),
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#555E9C",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans bg-slate-50 text-slate-900 antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
