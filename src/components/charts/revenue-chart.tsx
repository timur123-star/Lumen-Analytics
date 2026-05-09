"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatCurrency } from "@/lib/utils";
import type { RevenuePoint } from "@/lib/data";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { useLocale } from "@/components/locale-provider";

export type RevenueChartMetric = "mrr" | "arr" | "net";

const TOOLTIP_LABELS: Record<RevenueChartMetric, Record<string, string>> = {
  mrr: { mrr: "MRR", newMrr: "New MRR" },
  arr: { arr: "ARR" },
  net: { net: "Net new MRR", churnedMrr: "Churned MRR" },
};

export function RevenueChart({
  data,
  metric = "mrr",
}: {
  data: RevenuePoint[];
  metric?: RevenueChartMetric;
}) {
  const { locale } = useLocale();
  const formatDate = React.useCallback(
    (iso: string) =>
      new Date(iso).toLocaleDateString(locale, {
        month: "short",
        day: "numeric",
      }),
    [locale],
  );
  const [revealed, setRevealed] = React.useState(false);
  React.useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setRevealed(true);
      return;
    }
    const id = window.requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const series = React.useMemo(() => {
    if (metric === "arr") {
      return data.map((p) => ({ ...p, arr: p.mrr * 12 }));
    }
    if (metric === "net") {
      return data.map((p) => ({
        ...p,
        net: p.newMrr - p.churnedMrr,
      }));
    }
    return data;
  }, [data, metric]);

  return (
    <div
      className="relative h-[280px] w-full"
      style={{
        clipPath: revealed ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
        transition: "clip-path 1400ms cubic-bezier(0.22, 1, 0.36, 1) 80ms",
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={series}
          margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="primary-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.45} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="secondary-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b794f4" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#b794f4" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="warning-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f87171" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#f87171" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 4"
            vertical={false}
            stroke="hsl(var(--border) / 0.6)"
          />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) =>
              formatCurrency(v, { compact: true, locale })
            }
            width={56}
          />
          <Tooltip
            cursor={{
              stroke: "hsl(var(--primary) / 0.5)",
              strokeWidth: 1,
              strokeDasharray: "4 4",
            }}
            wrapperStyle={{ outline: "none" }}
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload}
                label={props.label as string | number | undefined}
                formatLabel={(label) =>
                  new Date(String(label)).toLocaleDateString(locale, {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                }
                rows={Object.fromEntries(
                  Object.entries(TOOLTIP_LABELS[metric]).map(([key, label]) => [
                    key,
                    {
                      label,
                      color:
                        key === "mrr" || key === "arr" || key === "net"
                          ? "hsl(var(--primary))"
                          : key === "churnedMrr"
                            ? "#f87171"
                            : "#b794f4",
                      format: (v) => formatCurrency(v, { locale }),
                    },
                  ]),
                )}
              />
            )}
          />
          {metric === "mrr" ? (
            <>
              <Area
                key="newMrr"
                type="monotone"
                dataKey="newMrr"
                stroke="#b794f4"
                strokeWidth={2}
                fill="url(#secondary-fill)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: "#b794f4",
                  stroke: "hsl(var(--background))",
                  strokeWidth: 2,
                }}
                isAnimationActive
                animationDuration={900}
              />
              <Area
                key="mrr"
                type="monotone"
                dataKey="mrr"
                stroke="hsl(var(--primary))"
                strokeWidth={2.4}
                fill="url(#primary-fill)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: "hsl(var(--primary))",
                  stroke: "hsl(var(--background))",
                  strokeWidth: 2,
                }}
                isAnimationActive
                animationDuration={1100}
              />
            </>
          ) : null}
          {metric === "arr" ? (
            <Area
              key="arr"
              type="monotone"
              dataKey="arr"
              stroke="hsl(var(--primary))"
              strokeWidth={2.4}
              fill="url(#primary-fill)"
              dot={false}
              activeDot={{
                r: 5,
                fill: "hsl(var(--primary))",
                stroke: "hsl(var(--background))",
                strokeWidth: 2,
              }}
              isAnimationActive
              animationDuration={1100}
            />
          ) : null}
          {metric === "net" ? (
            <>
              <Area
                key="churnedMrr"
                type="monotone"
                dataKey="churnedMrr"
                stroke="#f87171"
                strokeWidth={2}
                fill="url(#warning-fill)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: "#f87171",
                  stroke: "hsl(var(--background))",
                  strokeWidth: 2,
                }}
                isAnimationActive
                animationDuration={900}
              />
              <Area
                key="net"
                type="monotone"
                dataKey="net"
                stroke="hsl(var(--primary))"
                strokeWidth={2.4}
                fill="url(#primary-fill)"
                dot={false}
                activeDot={{
                  r: 5,
                  fill: "hsl(var(--primary))",
                  stroke: "hsl(var(--background))",
                  strokeWidth: 2,
                }}
                isAnimationActive
                animationDuration={1100}
              />
            </>
          ) : null}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

