"use client";

import * as React from "react";

/**
 * Soft gradient ribbon that follows the cursor with a small lag. Used
 * on the landing hero only. Disabled on touch devices and when
 * `prefers-reduced-motion: reduce` is set. The blob is render-only —
 * `pointer-events: none`, so it never interferes with clicks.
 */
export function CursorTrail() {
  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (reduceMotion || isTouch) return;

    const node = ref.current;
    if (!node) return;

    let targetX = window.innerWidth / 2;
    let targetY = -200;
    let currentX = targetX;
    let currentY = targetY;
    let raf = 0;
    let visible = false;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        node.style.opacity = "1";
      }
    };
    const onLeave = () => {
      visible = false;
      node.style.opacity = "0";
    };

    const tick = () => {
      // Easing: drift toward target by ~18% each frame for a soft trail.
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      node.style.transform = `translate3d(${currentX - 200}px, ${
        currentY - 200
      }px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-0 h-[400px] w-[400px] rounded-full opacity-0 mix-blend-screen transition-opacity duration-300"
      style={{
        background:
          "radial-gradient(circle, hsl(var(--primary) / 0.22) 0%, hsl(var(--primary) / 0) 65%)",
        filter: "blur(60px)",
        willChange: "transform, opacity",
      }}
    />
  );
}
