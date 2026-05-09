"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type ScrollRevealProps = React.HTMLAttributes<HTMLDivElement> & {
  /** ms */
  delay?: number;
  /**
   * Once the element has revealed, never re-hide it. Defaults to true so
   * the user doesn't see content disappear if they scroll back.
   */
  once?: boolean;
  /**
   * IntersectionObserver root margin — controls how early the reveal
   * fires. Default of `-12% 0px` waits until the element is well inside
   * the viewport so the animation reads as deliberate.
   */
  rootMargin?: string;
  /** Override the default fade-up motion. */
  variant?: "fade-up" | "fade" | "scale";
};

/**
 * IntersectionObserver-driven reveal wrapper. Marks the wrapper revealed
 * once it enters the viewport. Honours `prefers-reduced-motion` by
 * revealing immediately and skipping the transition.
 */
export const ScrollReveal = React.forwardRef<HTMLDivElement, ScrollRevealProps>(
  function ScrollReveal(
    {
      delay = 0,
      once = true,
      rootMargin = "0px 0px -12% 0px",
      variant = "fade-up",
      className,
      style,
      children,
      ...rest
    },
    forwardedRef
  ) {
    const innerRef = React.useRef<HTMLDivElement | null>(null);
    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        innerRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef)
          (forwardedRef as React.MutableRefObject<HTMLDivElement | null>).current =
            node;
      },
      [forwardedRef]
    );
    const [revealed, setRevealed] = React.useState(false);

    React.useEffect(() => {
      if (typeof window === "undefined") return;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduceMotion) {
        setRevealed(true);
        return;
      }
      const node = innerRef.current;
      if (!node) return;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setRevealed(true);
              if (once) observer.disconnect();
            } else if (!once) {
              setRevealed(false);
            }
          }
        },
        { rootMargin, threshold: 0.05 }
      );
      observer.observe(node);
      return () => observer.disconnect();
    }, [once, rootMargin]);

    return (
      <div
        ref={setRefs}
        data-reveal={variant}
        data-revealed={revealed ? "true" : "false"}
        className={cn("scroll-reveal", className)}
        style={{
          transitionDelay: revealed ? `${delay}ms` : "0ms",
          ...style,
        }}
        {...rest}
      >
        {children}
      </div>
    );
  }
);
