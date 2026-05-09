"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type Entry = {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string | Array<number | string> | null;
  color?: string;
  payload?: Record<string, unknown>;
};

type RowConfig = {
  label: string;
  color?: string;
  format: (value: number) => string;
};

export type ChartTooltipProps = {
  active?: boolean;
  payload?: Entry[];
  label?: string | number;
  formatLabel?: (label: string | number | undefined) => string;
  rows: Record<string, RowConfig>;
  className?: string;
};

export function ChartTooltip({
  active,
  payload,
  label,
  formatLabel,
  rows,
  className,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const visible = payload.filter(
    (entry) => entry.dataKey != null && rows[String(entry.dataKey)],
  );
  if (visible.length === 0) return null;
  const formattedLabel = formatLabel ? formatLabel(label) : String(label ?? "");
  return (
    <div
      className={cn(
        "rounded-xl border border-border/70 bg-popover/95 p-3 text-xs shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] backdrop-blur-md",
        className,
      )}
    >
      {formattedLabel ? (
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {formattedLabel}
        </p>
      ) : null}
      <ul className={cn("flex flex-col gap-1.5", formattedLabel ? "mt-2" : "")}>
        {visible.map((entry) => {
          const config = rows[String(entry.dataKey)]!;
          const color = config.color ?? entry.color ?? "hsl(var(--primary))";
          const raw = Array.isArray(entry.value) ? entry.value[0] : entry.value;
          const num = typeof raw === "number" ? raw : Number(raw ?? 0);
          return (
            <li
              key={String(entry.dataKey)}
              className="flex items-center gap-2"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: color }}
              />
              <span className="text-muted-foreground">{config.label}</span>
              <span className="ml-auto font-semibold tabular-nums">
                {Number.isNaN(num) ? "—" : config.format(num)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
