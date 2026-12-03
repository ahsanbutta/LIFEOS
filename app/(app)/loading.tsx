/** Minimal loading state for the authenticated app shell. */
export default function Loading() {
  return (
    <div className="p-6" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-1/3 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 animate-pulse rounded-[20px] bg-white dark:bg-slate-900" />
        <div className="h-32 animate-pulse rounded-[20px] bg-white dark:bg-slate-900" />
        <div className="h-32 animate-pulse rounded-[20px] bg-white dark:bg-slate-900" />
      </div>
    </div>
  );
}
