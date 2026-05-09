"use client";

import * as React from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipProps,
} from "recharts";

import { formatCurrency, formatNumber } from "@/lib/utils";
import type { PlanShare } from "@/lib/data";
import { useLocale } from "@/components/locale-provider";
import type { Locale } from "@/lib/i18n/locales";

const COLORS = ["#5159ff", "#8b5cf6", "#d946ef", "#f6a3ff"];

type ChartDatum = PlanShare & { __color: string };

function PlanTooltip({
  active,
  payload,
  locale,
}: TooltipProps<number, string> & { locale: Locale }) {
  if (!active || !payload?.length) return null;
  const datum = payload[0].payload as ChartDatum;
  return (
    <div className="pointer-events-none rounded-xl border border-border/70 bg-popover/95 p-3 text-xs shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] backdrop-blur-md">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-sm"
          style={{ background: datum.__color }}
        />
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {datum.plan}
        </span>
      </div>
      <p className="mt-1.5 text-sm font-semibold tabular-nums">
        {formatNumber(datum.customers, false, locale)}{" "}
        <span className="text-muted-foreground">customers</span>
      </p>
      <p className="text-xs tabular-nums text-muted-foreground">
        {formatCurrency(datum.revenue, { compact: true, locale })}/mo · MRR
      </p>
    </div>
  );
}

export function PlanShareChart({ data }: { data: PlanShare[] }) {
  const { locale } = useLocale();
  const total = data.reduce((acc, d) => acc + d.customers, 0);
  const enriched: ChartDatum[] = React.useMemo(
    () =>
      data.map((d, idx) => ({
        ...d,
        __color: COLORS[idx % COLORS.length],
      })),
    [data],
  );
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  return (
    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[180px,1fr]">
      <div className="relative h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <defs>
              {COLORS.map((color, i) => (
                <radialGradient key={i} id={`plan-fill-${i}`}>
                  <stop offset="0%" stopColor={color} stopOpacity={1} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.85} />
                </radialGradient>
              ))}
            </defs>
            <Pie
              data={enriched}
              dataKey="customers"
              nameKey="plan"
              innerRadius={56}
              outerRadius={80}
              paddingAngle={3}
              stroke="hsl(var(--card))"
              strokeWidth={2}
              isAnimationActive
              animationDuration={650}
              onMouseEnter={(_, idx) => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {enriched.map((_, idx) => (
                <Cell
                  key={idx}
                  fill={`url(#plan-fill-${idx % COLORS.length})`}
                  style={{
                    filter:
                      activeIndex === null || activeIndex === idx
                        ? "none"
                        : "saturate(0.4) opacity(0.55)",
                    transformOrigin: "center",
                    transform:
                      activeIndex === idx ? "scale(1.04)" : "scale(1)",
                    transition: "all 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              ))}
            </Pie>
            <Tooltip
              content={<PlanTooltip locale={locale} />}
              wrapperStyle={{ outline: "none", zIndex: 50 }}
              allowEscapeViewBox={{ x: true, y: true }}
              offset={20}
              cursor={false}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Customers
          </span>
          <span className="text-xl font-semibold tabular-nums">
            {formatNumber(total, false, locale)}
          </span>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-1">
        {enriched.map((row, idx) => {
          const share = total === 0 ? 0 : (row.customers / total) * 100;
          const isActive = activeIndex === idx;
          return (
            <li
              key={row.plan}
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
              className={
                "group flex items-center justify-between gap-2 rounded-md border border-border/60 bg-card/60 px-2.5 py-1.5 transition-all duration-200 " +
                (isActive
                  ? "border-primary/40 bg-card shadow-[0_4px_18px_-10px_hsl(var(--primary)/0.5)]"
                  : "hover:border-primary/30 hover:bg-card")
              }
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-sm transition-transform duration-200 group-hover:scale-125"
                  style={{ background: row.__color }}
                />
                <div className="flex flex-col leading-tight">
                  <span className="text-xs font-medium">{row.plan}</span>
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {formatCurrency(row.revenue, { compact: true, locale })}/mo
                  </span>
                </div>
              </div>
              <span className="text-xs font-semibold tabular-nums">
                {share.toFixed(1)}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
