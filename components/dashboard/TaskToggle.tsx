"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { cn, isTaskDone } from "@/lib/format";

export { isTaskDone };

/**
 * Checkbox toggle for a task on the dashboard.
 * Calls PATCH /api/tasks/:id with { status: "done" | "todo" } (tasks API,
 * owned by another workstream) and refreshes the server data on success.
 * Reverts optimistically on failure.
 */
export default function TaskToggle({
  taskId,
  done,
  title,
}: {
  taskId: string;
  done: boolean;
  title: string;
}) {
  const router = useRouter();
  const [checked, setChecked] = useState(done);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    const next = !checked;
    setChecked(next);
    setBusy(true);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next ? "done" : "todo" }),
      });
      if (!res.ok) throw new Error(`Toggle failed: ${res.status}`);
      router.refresh();
    } catch {
      setChecked(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={checked}
      aria-label={checked ? `Mark "${title}" as not done` : `Mark "${title}" as done`}
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
        checked
          ? "border-emerald-500 bg-emerald-500 text-white"
          : "border-slate-300 bg-white hover:border-[#555E9C] dark:border-slate-600 dark:bg-slate-900",
        busy && "opacity-60",
      )}
    >
      {checked ? <Check className="h-3.5 w-3.5" /> : null}
    </button>
  );
}
