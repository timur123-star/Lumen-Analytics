"use client";

import * as React from "react";

import { AnimatedNumber } from "@/components/ui/animated-number";

type HeroKpi = {
  label: string;
  /** Final numeric target (un-formatted). */
  target: number;
  /**
   * Maximum drift (in absolute units) applied to the target every refresh
   * tick.  Keeps the value near `target` but always slightly different so
   * the hero feels live.
   */
  drift?: number;
  /** Static prefix appended before the number (e.g. `"$"`). */
  prefix?: string;
  /** Static suffix appended after the number (e.g. `"%"`, `"k"`). */
  suffix?: string;
  /**
   * Number of decimals to render. Defaults to 0.  Use 1 for percentages
   * and other metrics where the digit after the decimal matters.
   */
  decimals?: number;
  /** Whether to render in compact notation (e.g. 1.2M). */
  compact?: boolean;
};

const DEFAULT_HERO_KPIS: HeroKpi[] = [
  {
    label: "MRR tracked",
    target: 757_000,
    drift: 1800,
    prefix: "$",
    compact: true,
  },
  { label: "Active customers", target: 1862, drift: 4 },
  {
    label: "Net revenue retention",
    target: 103,
    drift: 0.4,
    suffix: "%",
    decimals: 1,
  },
  { label: "Daily events", target: 12_400, drift: 90, compact: true },
];

function formatNumber(n: number, kpi: HeroKpi): string {
  const value = Math.max(0, n);
  if (kpi.compact) {
    if (value >= 1_000_000)
      return `${(value / 1_000_000).toFixed(kpi.decimals ?? 1)}M`;
    if (value >= 1_000)
      return `${(value / 1_000).toFixed(kpi.decimals ?? 0)}k`;
    return value.toFixed(kpi.decimals ?? 0);
  }
  if ((kpi.decimals ?? 0) === 0) return Math.round(value).toLocaleString();
  return value.toLocaleString(undefined, {
    minimumFractionDigits: kpi.decimals,
    maximumFractionDigits: kpi.decimals,
  });
}

export function HeroKpis({
  kpis,
  liveLabel,
}: { kpis?: HeroKpi[]; liveLabel?: string } = {}) {
  const heroKpis = kpis ?? DEFAULT_HERO_KPIS;
  const [values, setValues] = React.useState(() =>
    heroKpis.map((k) => k.target),
  );

  React.useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      setValues((prev) =>
        prev.map((_, i) => {
          const kpi = heroKpis[i];
          const drift = kpi.drift ?? Math.max(1, kpi.target * 0.002);
          const offset = (Math.random() * 2 - 1) * drift;
          return Math.max(0, kpi.target + offset);
        }),
      );
    }, 6000);
    return () => window.clearInterval(id);
  }, [heroKpis]);

  return (
    <div className="mt-16 w-full max-w-4xl">
      <div className="mb-3 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
        <span className="relative inline-flex h-2 w-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70 motion-reduce:hidden" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        {liveLabel ?? "Live · streaming demo data"}
      </div>
      <div className="grid grid-cols-2 gap-4 text-left sm:grid-cols-4">
        {heroKpis.map((kpi, i) => (
          <div
            key={kpi.label}
            className="hover-lift card-glow animate-fade-in-up rounded-2xl border border-border/70 bg-card/60 p-4 backdrop-blur-sm"
            style={{ animationDelay: `${260 + i * 50}ms` }}
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {kpi.label}
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
              {kpi.prefix ?? ""}
              <AnimatedNumber
                value={values[i]}
                duration={1100}
                delay={260 + i * 50}
                format={(n) => formatNumber(n, kpi)}
              />
              {kpi.suffix ?? ""}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
