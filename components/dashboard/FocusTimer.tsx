"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

/** Small 25-minute focus timer on the first "Today's Focus" item. */
export default function FocusTimer() {
  const FOCUS_SECONDS = 25 * 60;
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const reset = () => {
    setRunning(false);
    setSecondsLeft(FOCUS_SECONDS);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const started = secondsLeft !== FOCUS_SECONDS || running;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5">
      {started ? (
        <span className="rounded-full bg-[#555E9C]/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-[#3F4266] dark:bg-indigo-950 dark:text-indigo-200">
          {mm}:{ss}
        </span>
      ) : null}
      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        aria-label={running ? "Pause focus timer" : "Start 25-minute focus timer"}
        title={running ? "Pause focus timer" : "Start 25-minute focus timer"}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#555E9C] text-white shadow-sm transition-colors hover:bg-[#3F4266]"
      >
        {running ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
      </button>
      {started ? (
        <button
          type="button"
          onClick={reset}
          aria-label="Reset focus timer"
          title="Reset focus timer"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition-colors hover:text-[#0D0D18] dark:bg-slate-800 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </span>
  );
}
