"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * A subtle expanding ring that draws attention to the wrapped CTA on first
 * visit. Stops pulsing once the user hovers/clicks the child or after a fixed
 * window so it never feels spammy. Honors `prefers-reduced-motion`.
 */
export function PulseRing({
  children,
  duration = 6500,
  className,
}: {
  children: React.ReactNode;
  duration?: number;
  className?: string;
}) {
  const [active, setActive] = React.useState(true);

  React.useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setActive(false);
      return;
    }
    const t = window.setTimeout(() => setActive(false), duration);
    return () => window.clearTimeout(t);
  }, [duration]);

  return (
    <span
      className={cn("relative inline-flex isolate", className)}
      onMouseEnter={() => setActive(false)}
      onFocus={() => setActive(false)}
    >
      {active ? (
        <>
          <span
            aria-hidden
            className="absolute inset-0 -z-10 rounded-[12px] bg-primary/30 motion-reduce:hidden"
            style={{
              animation: "pulse-ring-fade 1700ms ease-out infinite",
            }}
          />
          <span
            aria-hidden
            className="absolute inset-0 -z-10 rounded-[12px] bg-primary/20 motion-reduce:hidden"
            style={{
              animation: "pulse-ring-fade 1700ms ease-out 850ms infinite",
            }}
          />
        </>
      ) : null}
      {children}
    </span>
  );
}
