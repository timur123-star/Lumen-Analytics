"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * A cursor-following radial-gradient overlay.
 *
 * Drop this into any positioned container (the closest positioned
 * ancestor) and it'll listen to that parent's pointermove and update
 * `--hs-mx` / `--hs-my` CSS variables so the gradient tracks the cursor.
 *
 * Stays as a child component (rather than baked into the card) so the
 * card itself can remain a Server Component and continue to receive
 * non-serializable React-component props (e.g. lucide-react icons).
 */
export function HoverSpotlight({
  size = 220,
  intensity = 0.16,
  className,
}: {
  /** Diameter of the radial gradient, in CSS pixels. */
  size?: number;
  /** Alpha of the inner stop (0..1). */
  intensity?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const parent = node.parentElement;
    if (!parent) return;
    const onMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      node.style.setProperty("--hs-mx", `${x}%`);
      node.style.setProperty("--hs-my", `${y}%`);
    };
    parent.addEventListener("pointermove", onMove);
    return () => parent.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
        className,
      )}
      style={{
        background: `radial-gradient(${size}px circle at var(--hs-mx, 50%) var(--hs-my, 50%), hsl(var(--primary) / ${intensity}), transparent 60%)`,
      }}
    />
  );
}
