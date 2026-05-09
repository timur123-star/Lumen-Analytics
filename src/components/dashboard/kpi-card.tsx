import * as React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatPercent } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { HoverSpotlight } from "@/components/ui/hover-spotlight";
import { KpiTilt } from "@/components/dashboard/kpi-tilt";

export type KpiCardProps = {
  label: string;
  value: React.ReactNode;
  delta: number;
  deltaLabel?: string;
  /** Whether a positive delta should be considered an improvement. Default true. */
  positiveIsGood?: boolean;
  hint?: React.ReactNode;
  trend?: number[];
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
  /** 0-based index used to stagger entrance animation. */
  index?: number;
};

function MiniSparkline({ values, good }: { values: number[]; good: boolean }) {
  const reactId = React.useId();
  const fillId = `kpi-spark-${reactId.replace(/[:]/g, "")}`;
  if (!values?.length) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 100 - ((v - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(" ");
  const last = values[values.length - 1];
  const lastX = 100;
  const lastY = 100 - ((last - min) / range) * 100;
  const stroke = good
    ? "hsl(var(--success))"
    : "hsl(var(--destructive))";
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="h-10 w-24"
      aria-hidden
    >
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
          <stop offset="100%" stopColor={stroke} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polyline
        points={`0,100 ${points} 100,100`}
        fill={`url(#${fillId})`}
        stroke="none"
      />
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={lastX} cy={lastY} r={2.5} fill={stroke} />
    </svg>
  );
}

export function KpiCard({
  label,
  value,
  delta,
  deltaLabel = "vs last 30d",
  positiveIsGood = true,
  hint,
  trend,
  icon: Icon,
  className,
  index = 0,
}: KpiCardProps) {
  const isUp = delta >= 0;
  const isGood = positiveIsGood ? isUp : !isUp;
  const delay = Math.min(index, 7) * 60;
  return (
    <Card
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "group relative overflow-hidden p-5 animate-fade-in-up card-glow tilt-3d",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-[2px] before:opacity-0 before:transition-opacity before:duration-300 before:content-['']",
        "before:bg-gradient-to-r before:from-transparent before:via-primary/60 before:to-transparent group-hover:before:opacity-100",
        className,
      )}
    >
      <HoverSpotlight size={220} intensity={0.16} />
      <KpiTilt maxTilt={4.5} parallax={4} />
      <div className="relative z-[1] flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </p>
        {Icon ? (
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary/15 group-hover:scale-110">
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
      </div>
      <div className="relative z-[1] mt-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">
            {value}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium ring-1 ring-inset transition-all",
                isGood
                  ? "bg-success/15 text-success ring-success/20"
                  : "bg-destructive/15 text-destructive ring-destructive/20",
              )}
            >
              {isUp ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {formatPercent(delta, 1)}
            </span>
            <span className="text-muted-foreground">{deltaLabel}</span>
          </div>
        </div>
        {trend ? <MiniSparkline values={trend} good={isGood} /> : null}
      </div>
      {hint ? (
        <p className="relative z-[1] mt-3 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </Card>
  );
}
