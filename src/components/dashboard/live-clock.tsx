"use client";

import * as React from "react";

import { useT } from "@/components/locale-provider";
import { cn } from "@/lib/utils";

/**
 * A "Live · updated Xs ago" indicator with a pulsing dot.  The clock is
 * driven entirely on the client so the SSR shell renders neutral copy
 * ("just now") and we tick on every animation frame in 1s buckets.
 */
export function LiveClock({ className }: { className?: string }) {
  const t = useT();
  const [seconds, setSeconds] = React.useState(0);

  React.useEffect(() => {
    const start = performance.now();
    let raf = 0;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const elapsed = Math.floor((performance.now() - start) / 1000);
      setSeconds((prev) => (prev !== elapsed ? elapsed : prev));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  const liveLabel = t.live?.label ?? "Live";
  const justNow = t.live?.justNow ?? "just now";
  const secondsAgo = t.live?.secondsAgo ?? "{n}s ago";
  const minutesAgo = t.live?.minutesAgo ?? "{n}m ago";
  const display =
    seconds < 5
      ? justNow
      : seconds < 60
        ? secondsAgo.replace("{n}", String(seconds))
        : minutesAgo.replace("{n}", String(Math.floor(seconds / 60)));

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground",
        className,
      )}
      aria-live="polite"
    >
      <span className="relative inline-flex h-1.5 w-1.5">
        <span className="absolute inset-0 rounded-full bg-success/60 animate-ping" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
      </span>
      <span>{liveLabel}</span>
      <span className="text-muted-foreground/70">·</span>
      <span className="tabular-nums">{display}</span>
    </span>
  );
}
