import Link from "next/link";
import { Orbit } from "lucide-react";
import { footerGroups } from "@/lib/site/navigation.config";
import { siteConfig } from "@/lib/site/site.config";

/** Public site footer (landing + public pages). Links come from the
 *  navigation config — public links only, never authenticated pages. */
export default function SiteFooter() {
  return (
    <footer className="border-t border-black/[0.05] py-12 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Link href="/" className="flex items-center gap-2.5" aria-label={`${siteConfig.name} — home`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lifeos to-violet-600 text-white shadow-sm">
                <Orbit className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight">{siteConfig.name}</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {siteConfig.tagline}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <p className="text-sm font-semibold">{group.title}</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                  {group.links.map((l) => (
                    <li key={l.href + l.label}>
                      <a href={l.href} className="hover:text-lifeos-ink dark:hover:text-white">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-10 border-t border-black/[0.05] pt-6 text-xs text-slate-400 dark:border-slate-800">
          © {new Date().getFullYear()} {siteConfig.legalName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
