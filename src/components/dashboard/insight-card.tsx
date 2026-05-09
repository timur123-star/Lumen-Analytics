import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Insight } from "@/lib/data";

const ICON_FOR: Record<Insight["severity"], React.ComponentType<{ className?: string }>> = {
  good: TrendingUp,
  warning: TrendingDown,
  alert: AlertTriangle,
  info: Sparkles,
};

const TONE: Record<Insight["severity"], string> = {
  good: "from-success/15 via-success/5 to-transparent text-success",
  warning: "from-warning/20 via-warning/5 to-transparent text-warning",
  alert: "from-destructive/20 via-destructive/5 to-transparent text-destructive",
  info: "from-primary/15 via-primary/5 to-transparent text-primary",
};

const VARIANT_FOR: Record<Insight["severity"], React.ComponentProps<typeof Badge>["variant"]> = {
  good: "success",
  warning: "warning",
  alert: "destructive",
  info: "default",
};

export function InsightCard({ insight }: { insight: Insight }) {
  const Icon = ICON_FOR[insight.severity];
  return (
    <Card
      className={cn(
        "group relative overflow-hidden p-5 transition-shadow hover:shadow-[0_18px_60px_-30px_hsl(var(--primary)/0.4)]",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-90",
          TONE[insight.severity],
        )}
        aria-hidden
      />
      <div className="relative flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span
            className={cn(
              "grid h-9 w-9 place-items-center rounded-xl border border-border/60 bg-background/80",
              TONE[insight.severity].split(" ").slice(-1).join(" "),
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
          <Badge variant={VARIANT_FOR[insight.severity]}>{insight.metric}</Badge>
        </div>
        <div className="flex flex-col gap-1.5">
          <h3 className="text-sm font-semibold leading-tight">
            {insight.title}
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {insight.detail}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex w-fit items-center gap-1 text-[11px] font-medium text-foreground/80 transition-colors hover:text-foreground"
        >
          Dig in <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </Card>
  );
}
