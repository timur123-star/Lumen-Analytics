"use client";

import * as React from "react";
import { Quote } from "lucide-react";

import { useT } from "@/components/locale-provider";
import { format } from "@/lib/i18n/format";

const META = [
  {
    name: "Marina Vasquez",
    company: "Northwind SaaS",
    initials: "MV",
    accent: "from-brand-500 to-fuchsia-500",
  },
  {
    name: "Devon Park",
    company: "Beam Studio",
    initials: "DP",
    accent: "from-violet-500 to-brand-500",
  },
  {
    name: "Sara Lindqvist",
    company: "Atlas Loop",
    initials: "SL",
    accent: "from-fuchsia-500 to-amber-400",
  },
] as const;

export function LandingTestimonials() {
  const t = useT();
  const items = t.landingTestimonialsContent.items;
  const [index, setIndex] = React.useState(0);

  const length = Math.min(items.length, META.length);

  React.useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [length]);

  const safeIndex = Math.min(index, length - 1);
  const meta = META[safeIndex];
  const entry = items[safeIndex];

  return (
    <div className="relative mx-auto max-w-3xl">
      <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/70 p-8 backdrop-blur-md sm:p-12">
        <Quote
          className="pointer-events-none absolute right-6 top-6 h-16 w-16 text-primary/10"
          aria-hidden
        />
        <div
          key={meta.name}
          className="relative animate-fade-in-up motion-reduce:animate-none"
          style={{ animationDuration: "520ms" }}
        >
          <p className="text-balance text-lg font-medium leading-relaxed sm:text-xl">
            &ldquo;{entry.quote}&rdquo;
          </p>
          <div className="mt-6 flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${meta.accent} text-sm font-semibold text-white shadow-lg shadow-primary/30`}
              aria-hidden
            >
              {meta.initials}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {meta.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {entry.role} · {meta.company}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-center gap-2">
        {META.slice(0, length).map((m, i) => (
          <button
            key={m.name}
            type="button"
            aria-label={format(t.landingTestimonialsContent.showFromAria, {
              name: m.name,
            })}
            aria-current={i === safeIndex ? "true" : undefined}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === safeIndex
                ? "w-6 bg-primary"
                : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
            }`}
          />
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {format(t.landingTestimonialsContent.quoteFromAria, {
          name: meta.name,
          role: entry.role,
          company: meta.company,
        })}
      </p>
    </div>
  );
}
