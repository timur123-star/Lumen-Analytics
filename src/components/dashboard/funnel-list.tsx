import * as React from "react";
import { ChevronRight } from "lucide-react";

import { cn, formatNumber } from "@/lib/utils";
import type { FunnelStep } from "@/lib/data";
import type { Locale } from "@/lib/i18n/locales";

export function FunnelList({
  steps,
  locale,
}: {
  steps: FunnelStep[];
  locale?: Locale;
}) {
  const max = steps[0]?.value ?? 1;
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((step, idx) => {
        const ratio = step.value / max;
        return (
          <li
            key={step.step}
            style={{ animationDelay: `${idx * 80}ms` }}
            className="group relative animate-fade-in-up overflow-hidden rounded-xl border border-border/60 bg-muted/20 px-4 py-3 transition-all duration-200 hover:border-primary/40 hover:bg-muted/40"
          >
            <span
              className={cn(
                "absolute inset-y-0 left-0 origin-left bg-gradient-to-r from-primary/30 via-primary/15 to-primary/5",
                "transition-[width] duration-700 ease-out",
              )}
              style={{ width: `${ratio * 100}%` }}
              aria-hidden
            />
            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-border/60 bg-background text-[11px] font-semibold tabular-nums transition-all duration-200 group-hover:border-primary/40 group-hover:text-primary">
                  {idx + 1}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-medium">{step.step}</p>
                  <p className="text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 whitespace-nowrap text-xs">
                <span className="font-semibold tabular-nums">
                  {formatNumber(step.value, false, locale)}
                </span>
                {step.conversionFromPrev !== null ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-background/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                    <ChevronRight className="h-3 w-3" />
                    {(step.conversionFromPrev * 100).toFixed(1)}%
                  </span>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
