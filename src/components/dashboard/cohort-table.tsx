import * as React from "react";

import { cn } from "@/lib/utils";
import type { CohortRow } from "@/lib/data";

function shadeFor(value: number) {
  if (value >= 0.95) return "bg-success/40 text-success-foreground";
  if (value >= 0.85) return "bg-success/30 text-success-foreground";
  if (value >= 0.75) return "bg-primary/30 text-foreground";
  if (value >= 0.65) return "bg-primary/20 text-foreground";
  if (value >= 0.55) return "bg-warning/30 text-warning-foreground";
  return "bg-destructive/25 text-destructive-foreground";
}

export function CohortTable({ rows }: { rows: CohortRow[] }) {
  const maxPeriods = Math.max(...rows.map((r) => r.retention.length));
  const columns = Array.from({ length: maxPeriods }, (_, i) => `M${i}`);
  return (
    <div className="overflow-x-auto rounded-2xl border border-border/70 bg-card">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
          <tr className="border-b border-border/60">
            <th className="px-4 py-3 font-medium">Cohort</th>
            <th className="px-4 py-3 text-right font-medium">Size</th>
            {columns.map((c) => (
              <th
                key={c}
                className="px-2 py-3 text-center font-medium tabular-nums"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.cohort}
              className="border-b border-border/40 last:border-b-0"
            >
              <td className="px-4 py-2 align-middle text-xs font-medium tabular-nums">
                {row.cohort}
              </td>
              <td className="px-4 py-2 text-right align-middle text-xs tabular-nums text-muted-foreground">
                {row.size.toLocaleString()}
              </td>
              {columns.map((c, idx) => {
                const value = row.retention[idx];
                if (value === undefined) {
                  return (
                    <td
                      key={c}
                      className="px-1.5 py-2 text-center align-middle text-[11px] text-muted-foreground/50"
                    >
                      —
                    </td>
                  );
                }
                return (
                  <td key={c} className="px-1.5 py-2 align-middle">
                    <span
                      className={cn(
                        "inline-flex h-7 w-full min-w-[48px] items-center justify-center rounded-md text-[11px] font-medium tabular-nums",
                        shadeFor(value),
                      )}
                    >
                      {Math.round(value * 100)}%
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
