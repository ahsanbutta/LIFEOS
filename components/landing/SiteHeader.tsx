"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Orbit, X } from "lucide-react";
import { Button } from "@/components/ui";
import { headerLinks, type NavLink } from "@/lib/site/navigation.config";
import { siteConfig } from "@/lib/site/site.config";

/** Public site header (landing + public pages). Mobile menu state lives here
 *  so the page itself can stay a server component. */
export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navLinks: NavLink[] = headerLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.05] bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${siteConfig.name} — home`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lifeos to-violet-600 text-white shadow-sm">
            <Orbit className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight">{siteConfig.name}</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-lifeos-ink dark:text-slate-300 dark:hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Button href="/login" variant="ghost">
            Log in
          </Button>
          <Button href="/signup">Get Started Free</Button>
        </div>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      {menuOpen ? (
        <nav className="border-t border-black/[0.05] px-4 py-3 md:hidden dark:border-slate-800" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-full px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2">
              <Button href="/login" variant="outline" className="flex-1">
                Log in
              </Button>
              <Button href="/signup" className="flex-1">
                Get Started Free
              </Button>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
