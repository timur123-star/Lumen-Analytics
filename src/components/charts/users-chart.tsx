"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatNumber } from "@/lib/utils";
import type { UsersPoint } from "@/lib/data";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { useLocale } from "@/components/locale-provider";

export function UsersChart({ data }: { data: UsersPoint[] }) {
  const { locale } = useLocale();
  const formatDate = React.useCallback(
    (iso: string) =>
      new Date(iso).toLocaleDateString(locale, {
        month: "short",
        day: "numeric",
      }),
    [locale],
  );
  const transformed = data.map((d) => ({
    ...d,
    churnedNeg: -d.churned,
  }));
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={transformed}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          stackOffset="sign"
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
            minTickGap={20}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) => formatNumber(v, true, locale)}
            width={48}
          />
          <Tooltip
            cursor={{ fill: "hsl(var(--primary) / 0.06)" }}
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
                  signups: {
                    label: "Signups",
                    color: "hsl(var(--primary))",
                    format: (v) => formatNumber(v, false, locale),
                  },
                  churnedNeg: {
                    label: "Churned",
                    color: "hsl(var(--destructive))",
                    format: (v) => formatNumber(Math.abs(v), false, locale),
                  },
                }}
              />
            )}
          />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            wrapperStyle={{ fontSize: 11, paddingBottom: 8 }}
            formatter={(value: string) => {
              if (value === "signups") return "Signups";
              if (value === "churnedNeg") return "Churned";
              return value;
            }}
          />
          <Bar
            dataKey="signups"
            stackId="users"
            fill="hsl(var(--primary))"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="churnedNeg"
            stackId="users"
            fill="hsl(var(--destructive))"
            radius={[0, 0, 6, 6]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
