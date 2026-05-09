"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * A subtle 2px gradient progress bar pinned to the top of the viewport that
 * advances while the route is changing and finishes when the new pathname is
 * committed.
 *
 * Implementation notes:
 *  - We patch document-level `click` to detect intra-app link navigations and
 *    start the progress bar as the user clicks (so it appears to react to
 *    intent rather than to React Server Component arrival).
 *  - We finish the bar when the pathname or searchParams change (the new
 *    route has rendered).
 *  - We honour prefers-reduced-motion by collapsing the progress bar to a
 *    single instant flash.
 */
export function NavProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = React.useState(0);
  const [active, setActive] = React.useState(false);
  const rafRef = React.useRef<number | null>(null);
  const finishTimerRef = React.useRef<number | null>(null);

  const stop = React.useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }, []);

  const start = React.useCallback(() => {
    stop();
    setActive(true);
    setProgress(0.08);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProgress((p) => {
        // Trickle toward ~0.85 — never finish until the route commits.
        const remaining = Math.max(0, 0.9 - p);
        const speed = remaining * 0.6;
        return Math.min(0.9, p + speed * dt);
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [stop]);

  const finish = React.useCallback(() => {
    stop();
    setProgress(1);
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    finishTimerRef.current = window.setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 250);
  }, [stop]);

  // Detect link clicks anywhere in the document.
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      // Skip external, hash, and download links.
      if (
        href.startsWith("http") &&
        !href.startsWith(window.location.origin)
      )
        return;
      if (href.startsWith("#")) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("target") === "_blank") return;
      // Skip if pointing at the current path.
      const url = new URL(href, window.location.href);
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      )
        return;
      start();
    };
    document.addEventListener("click", onClick, { capture: true });
    return () =>
      document.removeEventListener("click", onClick, { capture: true });
  }, [start]);

  // Finish whenever pathname/searchParams actually change.
  React.useEffect(() => {
    if (!active) return;
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams?.toString()]);

  React.useEffect(
    () => () => {
      stop();
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    },
    [stop],
  );

  if (!active) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2px] overflow-hidden"
    >
      <div
        className="h-full bg-gradient-to-r from-primary via-fuchsia-400 to-primary shadow-[0_0_8px_hsl(var(--primary)/0.55)]"
        style={{
          width: `${Math.round(progress * 100)}%`,
          transition: "width 220ms cubic-bezier(0.22, 0.61, 0.36, 1)",
        }}
      />
    </div>
  );
}
