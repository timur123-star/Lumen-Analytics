"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  Sparkles,
  UserPlus,
  Users as UsersIcon,
  XCircle,
  CheckCircle2,
} from "lucide-react";

import { cn, formatCurrency, formatRelativeTime } from "@/lib/utils";
import type { ActivityEvent } from "@/lib/data";
import { useLocale } from "@/components/locale-provider";

const ICONS: Record<ActivityEvent["type"], React.ComponentType<{ className?: string }>> = {
  signup: UserPlus,
  subscription_started: Sparkles,
  subscription_upgraded: ArrowUpRight,
  subscription_downgraded: ArrowDownRight,
  subscription_cancelled: XCircle,
  invoice_paid: CheckCircle2,
  invoice_failed: CreditCard,
  alert_triggered: AlertTriangle,
};

function statusTone(status: ActivityEvent["status"]) {
  if (status === "success") return "bg-success/15 text-success";
  if (status === "warning") return "bg-warning/15 text-warning";
  if (status === "danger") return "bg-destructive/15 text-destructive";
  return "bg-primary/15 text-primary";
}

export function ActivityFeed({
  events,
  limit,
}: {
  events: ActivityEvent[];
  limit?: number;
}) {
  const { t, locale } = useLocale();
  const labels = t.activityFeed.labels;
  const items = limit ? events.slice(0, limit) : events;
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
        <UsersIcon className="h-5 w-5" />
        {t.activityFeed.empty}
      </div>
    );
  }
  return (
    <ol className="relative flex flex-col gap-1">
      {items.map((event) => {
        const Icon = ICONS[event.type];
        return (
          <li
            key={event.id}
            className="group flex items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent/50"
          >
            <span
              className={cn(
                "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                statusTone(event.status),
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <p className="text-sm font-medium leading-tight">
                  {labels[event.type]}
                </p>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(event.timestamp, locale)}
                </span>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                <span className="font-medium text-foreground/90">
                  {event.user.name}
                </span>{" "}
                · {event.user.email}
                {event.plan ? (
                  <>
                    {" · "}
                    <span className="text-foreground/80">{event.plan}</span>
                  </>
                ) : null}
                {typeof event.amount === "number" ? (
                  <>
                    {" · "}
                    <span className="text-foreground/80">
                      {formatCurrency(event.amount, { locale })}
                    </span>
                  </>
                ) : null}
              </p>
            </div>
            <span className="ml-2 hidden shrink-0 self-center rounded-md border border-border/70 bg-background/60 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:inline-flex">
              {event.source}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
