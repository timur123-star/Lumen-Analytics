"use client";

import * as React from "react";

/**
 * A cursor-following spotlight overlay for the marketing hero.  Tracks the
 * pointer relative to the closest positioned ancestor and updates two CSS
 * custom properties (`--mx`, `--my`) so the gradient can move smoothly via
 * GPU compositing.
 */
export function MarketingSpotlight({
  className,
}: {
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
      node.style.setProperty("--mx", `${x}%`);
      node.style.setProperty("--my", `${y}%`);
    };
    parent.addEventListener("pointermove", onMove);
    return () => parent.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className={className ?? "pointer-events-none absolute inset-0 -z-[1] opacity-90 transition-opacity"}
      style={{
        background:
          "radial-gradient(600px circle at var(--mx, 50%) var(--my, 30%), hsl(var(--primary) / 0.18), transparent 60%)",
      }}
    />
  );
}
