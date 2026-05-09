import * as React from "react";

import { formatCurrency, formatNumber } from "@/lib/utils";
import type { CountryRevenue } from "@/lib/data";
import type { Locale } from "@/lib/i18n/locales";

export function GeographyList({
  data,
  locale,
}: {
  data: CountryRevenue[];
  locale?: Locale;
}) {
  const max = Math.max(...data.map((c) => c.revenue));
  return (
    <ul className="flex flex-col divide-y divide-border/60">
      {data.map((row) => {
        const percent = (row.revenue / max) * 100;
        return (
          <li
            key={row.country}
            className="flex items-center justify-between gap-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="text-base leading-none">{row.flag}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{row.country}</p>
                <p className="text-[11px] text-muted-foreground">
                  {formatNumber(row.customers, false, locale)} customers
                </p>
              </div>
            </div>
            <div className="flex w-40 items-center gap-3">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-700"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="w-16 text-right text-xs font-semibold tabular-nums">
                {formatCurrency(row.revenue, { compact: true, locale })}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
