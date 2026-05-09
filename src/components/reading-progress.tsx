"use client";

import * as React from "react";

/**
 * Slim gradient bar at the top of the document that tracks how far the
 * user has scrolled through the page. Independent from the route-change
 * NavProgress in the dashboard shell. Honours `prefers-reduced-motion`
 * by switching to a static color on update.
 */
export function ReadingProgress() {
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      setProgress(ratio);
    };
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]"
      style={{
        // The gradient bar itself is full-width; we mask the right portion
        // by translating it left as a percentage. Avoids width changes
        // (which would force layout) and keeps the gradient anchored.
        transform: `translateZ(0)`,
      }}
    >
      <div
        className="h-full origin-left bg-gradient-to-r from-brand-500 via-fuchsia-400 to-primary motion-reduce:transition-none"
        style={{
          transform: `scaleX(${progress})`,
          transition: "transform 80ms linear",
          opacity: progress > 0.005 ? 1 : 0,
        }}
      />
    </div>
  );
}
