"use client";

import * as React from "react";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { useLocale } from "@/components/locale-provider";
import { formatCurrency } from "@/lib/utils";

/**
 * Tiny client wrapper that picks an appropriate formatter and animates
 * the count-up.  Server components can render `<KpiNumber kind="currency"
 * value={...} />` without having to pass functions across the boundary.
 */
export function KpiNumber({
  value,
  kind = "count",
  delay = 0,
  duration = 1200,
  decimals,
  prefix,
  suffix,
}: {
  value: number;
  kind?: "currency" | "percent" | "count";
  delay?: number;
  duration?: number;
  /** Optional override for decimal places. */
  decimals?: number;
  /** Static prefix, e.g. `"$"` for non-currency numerics that still want one. */
  prefix?: string;
  /** Static suffix, e.g. `"%"`. */
  suffix?: string;
}) {
  const { locale } = useLocale();
  const format = React.useCallback(
    (n: number) => {
      if (kind === "currency") {
        return `${prefix ?? ""}${formatCurrency(n, { locale })}${suffix ?? ""}`;
      }
      if (kind === "percent") {
        return `${prefix ?? ""}${n.toFixed(decimals ?? 1)}%${suffix ?? ""}`;
      }
      const rounded = (decimals ?? 0) === 0
        ? Math.round(n).toLocaleString(locale)
        : n.toLocaleString(locale, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          });
      return `${prefix ?? ""}${rounded}${suffix ?? ""}`;
    },
    [kind, decimals, prefix, suffix, locale],
  );

  return (
    <AnimatedNumber
      value={value}
      duration={duration}
      delay={delay}
      format={format}
    />
  );
}
