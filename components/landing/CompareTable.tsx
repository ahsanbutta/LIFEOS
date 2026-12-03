import { Check, Minus } from "lucide-react";
import { compareContent } from "@/lib/site/content.config";
import { siteConfig } from "@/lib/site/site.config";

/**
 * "Why LifeOS" comparison table. Renders nothing until the owner adds at
 * least one competitor to lib/site/content.config.ts (competitors are never
 * invented). LifeOS values come from the real product.
 */
export default function CompareTable() {
  const { rows, competitors } = compareContent;
  if (competitors.length === 0) return null;

  return (
    <div className="mt-12 overflow-x-auto rounded-[20px] border border-black/[0.05] bg-white shadow-[0_1px_3px_rgba(13,13,24,0.05)] dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <caption className="sr-only">Comparison of LifeOS with other life-management apps</caption>
        <thead>
          <tr className="border-b border-black/[0.05] dark:border-slate-800">
            <th scope="col" className="px-5 py-4 font-semibold">
              <span className="sr-only">Feature</span>
            </th>
            <th scope="col" className="px-5 py-4 font-semibold text-lifeos">
              {siteConfig.name}
            </th>
            {competitors.map((c) => (
              <th key={c.name} scope="col" className="px-5 py-4 font-semibold">
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.label} className="border-b border-black/[0.04] last:border-0 dark:border-slate-800">
              <th scope="row" className="px-5 py-3.5 font-medium text-slate-700 dark:text-slate-200">
                {row.label}
              </th>
              <td className="px-5 py-3.5">
                <span className="inline-flex items-center gap-1.5 font-medium text-lifeos-deep dark:text-indigo-200">
                  <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  {row.lifeos}
                </span>
              </td>
              {competitors.map((c) => (
                <td key={c.name} className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                  {c.values[i] ? (
                    c.values[i]
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Minus className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">Not specified</span>
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
