"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type AnimatedNumberProps = {
  /** The final numeric value to animate to. */
  value: number;
  /** A formatter that receives the *current* (interpolated) value. */
  format?: (n: number) => string;
  /** Animation duration in ms. */
  duration?: number;
  /** Delay before the animation starts in ms. */
  delay?: number;
  /**
   * If true, force a count-up from 0 even on first mount.  Default `false`
   * — first mount preserves the SSR-rendered final value (no flash to 0)
   * and only subsequent value changes animate from previous to new.
   */
  animateOnMount?: boolean;
  className?: string;
  /** Reduce-motion users will see the formatted final value immediately. */
  preserveDigits?: boolean;
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Animates a numeric value with a small "count-up" effect when it
 * changes.  Honours prefers-reduced-motion.
 *
 * On first mount the SSR-rendered final value is preserved so users
 * never see a `0 → value` flash on hydration.  Subsequent changes to
 * `value` smoothly interpolate from the previous to the new value.
 */
export function AnimatedNumber({
  value,
  format = (n) => Math.round(n).toString(),
  duration = 900,
  delay = 0,
  animateOnMount = false,
  className,
  preserveDigits = true,
}: AnimatedNumberProps) {
  const [display, setDisplay] = React.useState(value);
  const startedRef = React.useRef(false);
  const fromRef = React.useRef(value);

  React.useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setDisplay(value);
      fromRef.current = value;
      startedRef.current = true;
      return;
    }

    // Skip animation on first mount unless the caller explicitly opts in.
    if (!startedRef.current && !animateOnMount) {
      startedRef.current = true;
      fromRef.current = value;
      setDisplay(value);
      return;
    }

    const from = startedRef.current ? fromRef.current : 0;
    const to = value;
    fromRef.current = to;
    startedRef.current = true;

    if (from === to) {
      setDisplay(to);
      return;
    }

    let raf = 0;
    let cancelled = false;
    const start = performance.now() + delay;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = Math.max(0, now - start);
      const t = Math.min(1, elapsed / duration);
      const eased = easeOutCubic(t);
      setDisplay(from + (to - from) * eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(to);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [value, duration, delay, animateOnMount]);

  return (
    <span
      className={cn(
        preserveDigits ? "tabular-nums" : undefined,
        className,
      )}
    >
      {format(display)}
    </span>
  );
}
