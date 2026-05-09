"use client";

import * as React from "react";

/**
 * <Magnetic /> wraps a single child with a "magnetic" pull toward the
 * cursor while the user hovers nearby.  Used on primary CTAs on the
 * landing page so the buttons feel reactive without any extra
 * decoration.
 *
 * The pull is implemented via a CSS transform on the wrapper rather
 * than the child, so the child's own transform / animations (e.g. the
 * `hover:-translate-y-[1px]` on `<Button />`) compose cleanly.
 */
export function Magnetic({
  children,
  /** Maximum pull distance in CSS pixels. */
  strength = 14,
  /** Distance, in CSS pixels, from the wrapper edge at which the pull starts. */
  radius = 70,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  radius?: number;
  className?: string;
}) {
  const wrapperRef = React.useRef<HTMLSpanElement | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const lastEvent = React.useRef<PointerEvent | null>(null);

  React.useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const reduced = typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;
    if (reduced) return;

    const apply = () => {
      const ev = lastEvent.current;
      rafRef.current = null;
      if (!ev) {
        wrapper.style.transform = "";
        return;
      }
      const rect = wrapper.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = ev.clientX - cx;
      const dy = ev.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(rect.width, rect.height) / 2 + radius;
      if (dist > reach) {
        wrapper.style.transform = "";
        return;
      }
      const falloff = 1 - Math.min(1, dist / reach);
      const tx = (dx / reach) * strength * falloff;
      const ty = (dy / reach) * strength * falloff;
      wrapper.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    };

    const onMove = (e: PointerEvent) => {
      lastEvent.current = e;
      if (rafRef.current == null) {
        rafRef.current = window.requestAnimationFrame(apply);
      }
    };

    const onLeave = () => {
      lastEvent.current = null;
      if (rafRef.current == null) {
        rafRef.current = window.requestAnimationFrame(apply);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      wrapper.style.transform = "";
    };
  }, [strength, radius]);

  return (
    <span
      ref={wrapperRef}
      className={className}
      style={{
        display: "inline-flex",
        transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
      }}
    >
      {children}
    </span>
  );
}
