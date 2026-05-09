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
import type { CustomerMrrPoint } from "@/lib/data";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import { useLocale } from "@/components/locale-provider";

export function CustomerMrrChart({ data }: { data: CustomerMrrPoint[] }) {
  const { locale } = useLocale();
  const formatDate = React.useCallback(
    (iso: string) =>
      new Date(iso).toLocaleDateString(locale, {
        month: "short",
        year: "2-digit",
      }),
    [locale],
  );
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="cust-mrr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.42} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 4"
            vertical={false}
            stroke="hsl(var(--border) / 0.5)"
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
            width={52}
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
                    year: "numeric",
                  })
                }
                rows={{
                  mrr: {
                    label: "MRR",
                    color: "hsl(var(--primary))",
                    format: (v) => formatCurrency(v, { locale }),
                  },
                }}
              />
            )}
          />
          <Area
            type="monotone"
            dataKey="mrr"
            stroke="hsl(var(--primary))"
            strokeWidth={2.4}
            fill="url(#cust-mrr)"
            dot={false}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
