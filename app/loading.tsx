/** Minimal loading state shown while a route segment loads. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-2/3 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="mt-4 h-4 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="mt-2 h-4 w-5/6 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      <div className="mt-8 h-48 w-full animate-pulse rounded-[20px] bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
