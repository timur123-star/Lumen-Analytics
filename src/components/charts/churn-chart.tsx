"use client";

import * as React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ChurnPoint } from "@/lib/data";
import { useLocale } from "@/components/locale-provider";
import { ChartTooltip } from "@/components/charts/chart-tooltip";

export function ChurnChart({ data }: { data: ChurnPoint[] }) {
  const { t, locale } = useLocale();
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(locale, { month: "short", day: "numeric" });
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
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
            yAxisId="left"
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            domain={[0, "dataMax + 0.6"]}
            tickFormatter={(v: number) => `${v.toFixed(1)}%`}
            width={44}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            domain={[90, "dataMax + 4"]}
            tickFormatter={(v: number) => `${v.toFixed(0)}%`}
            width={42}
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
                  })
                }
                rows={{
                  churnRate: {
                    label: t.dashboard.legendChurn,
                    color: "hsl(var(--destructive))",
                    format: (v) => `${v.toFixed(2)}%`,
                  },
                  netRevenueRetention: {
                    label: t.dashboard.legendNrr,
                    color: "hsl(var(--success))",
                    format: (v) => `${v.toFixed(1)}%`,
                  },
                }}
              />
            )}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="churnRate"
            stroke="hsl(var(--destructive))"
            strokeWidth={2.4}
            dot={false}
            activeDot={{ r: 4 }}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="netRevenueRetention"
            stroke="hsl(var(--success))"
            strokeWidth={2.4}
            dot={false}
            activeDot={{ r: 4 }}
            strokeDasharray="6 4"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
