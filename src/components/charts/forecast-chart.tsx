"use client";

import * as React from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatCurrency } from "@/lib/utils";
import type { ForecastPoint } from "@/lib/data";
import { useLocale } from "@/components/locale-provider";
import { ChartTooltip } from "@/components/charts/chart-tooltip";

export function ForecastChart({ data }: { data: ForecastPoint[] }) {
  const { t, locale } = useLocale();
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(locale, { month: "short", day: "numeric" });
  const splitDate = data.find((p) => p.actual === null)?.date;
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="forecast-band" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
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
                rows={{
                  actual: {
                    label: t.insightsPage.actualMrr ?? "Actual MRR",
                    color: "hsl(var(--primary))",
                    format: (v) => formatCurrency(v, { locale }),
                  },
                  forecast: {
                    label: t.insightsPage.forecastTitle,
                    color: "hsl(var(--primary))",
                    format: (v) => formatCurrency(v, { locale }),
                  },
                }}
              />
            )}
          />
          <Area
            type="monotone"
            dataKey="upper"
            stroke="transparent"
            fill="url(#forecast-band)"
            stackId="band"
          />
          <Area
            type="monotone"
            dataKey="lower"
            stroke="transparent"
            fill="hsl(var(--background))"
            stackId="band"
          />
          <Line
            type="monotone"
            dataKey="actual"
            stroke="hsl(var(--primary))"
            strokeWidth={2.4}
            dot={false}
            activeDot={{ r: 5 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="forecast"
            stroke="hsl(var(--primary))"
            strokeDasharray="5 5"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          {splitDate ? (
            <ReferenceLine
              x={splitDate}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="2 4"
              label={{
                value: t.insightsPage.todayLabel ?? "Today",
                position: "top",
                fill: "hsl(var(--muted-foreground))",
                fontSize: 10,
              }}
            />
          ) : null}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
