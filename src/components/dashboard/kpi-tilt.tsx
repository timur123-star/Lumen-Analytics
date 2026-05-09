"use client";

import * as React from "react";

/**
 * 3D tilt overlay for KPI / pricing / hero cards.
 *
 * Drop into any positioned container (the closest positioned ancestor) and
 * the parent will get a subtle 3D rotation that follows the cursor while
 * hovered.  The effect respects `prefers-reduced-motion` and is purely
 * decorative — no behaviour change for keyboard / screen-reader users.
 *
 * Stays as a child component so the parent (e.g. KpiCard) can remain a
 * Server Component and continue receiving non-serialisable props.
 */
export function KpiTilt({
  /** Maximum tilt in degrees. */
  maxTilt = 6,
  /** Multiplier for the parallax shift (1 = follow cursor 1:1, 0 = none). */
  parallax = 6,
}: {
  maxTilt?: number;
  parallax?: number;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const lastEvent = React.useRef<{ x: number; y: number; rect: DOMRect } | null>(null);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const parent = node.parentElement as HTMLElement | null;
    if (!parent) return;

    const reduced = typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;
    if (reduced) return;

    parent.style.transformStyle = "preserve-3d";
    parent.style.willChange = "transform";

    const apply = () => {
      const ev = lastEvent.current;
      if (!ev) return;
      const px = (ev.x - ev.rect.left) / ev.rect.width; // 0..1
      const py = (ev.y - ev.rect.top) / ev.rect.height; // 0..1
      const rx = (0.5 - py) * maxTilt;
      const ry = (px - 0.5) * maxTilt;
      const tx = (px - 0.5) * parallax;
      const ty = (py - 0.5) * parallax;
      parent.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      rafRef.current = null;
    };

    const onMove = (e: PointerEvent) => {
      lastEvent.current = {
        x: e.clientX,
        y: e.clientY,
        rect: parent.getBoundingClientRect(),
      };
      if (rafRef.current == null) {
        rafRef.current = window.requestAnimationFrame(apply);
      }
    };

    const onLeave = () => {
      lastEvent.current = null;
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      parent.style.transform = "";
    };

    parent.addEventListener("pointermove", onMove);
    parent.addEventListener("pointerleave", onLeave);
    parent.addEventListener("pointercancel", onLeave);

    return () => {
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      parent.removeEventListener("pointercancel", onLeave);
      parent.style.transform = "";
      parent.style.willChange = "";
      parent.style.transformStyle = "";
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [maxTilt, parallax]);

  return <div ref={ref} aria-hidden className="hidden" />;
}
