"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Calendar } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  RANGE_OPTIONS,
  type RangeKey,
  normaliseRange,
} from "@/components/dashboard/date-range";
import { useT } from "@/components/locale-provider";

export function DateRangeSelector({
  paramName = "range",
  className,
}: {
  paramName?: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = normaliseRange(searchParams?.get(paramName));
  const t = useT();

  const update = (next: RangeKey) => {
    const params = new URLSearchParams(searchParams?.toString());
    if (next === "30d") {
      params.delete(paramName);
    } else {
      params.set(paramName, next);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  return (
    <div
      role="radiogroup"
      aria-label={t.ranges["30d"]}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-border/60 bg-card/60 p-0.5 text-xs",
        className,
      )}
    >
      <span
        aria-hidden
        className="ml-1 flex h-7 items-center text-muted-foreground"
      >
        <Calendar className="h-3.5 w-3.5" />
      </span>
      {RANGE_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={current === opt.value}
          aria-label={t.ranges[opt.value]}
          onClick={() => update(opt.value)}
          className={cn(
            "h-7 min-w-9 rounded-full px-2 font-medium tabular-nums transition-all duration-200",
            current === opt.value
              ? "bg-background text-foreground shadow-[0_1px_0_0_hsl(var(--border)),0_4px_12px_-6px_hsl(var(--primary)/0.4)] ring-1 ring-border/70"
              : "text-muted-foreground hover:bg-accent/40 hover:text-foreground",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
