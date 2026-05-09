"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/components/locale-provider";

type NotificationKind = "alert" | "milestone" | "digest" | "ai";

type Notification = {
  id: string;
  kind: NotificationKind;
  titleKey: NotificationCopyKey;
  bodyKey: NotificationCopyKey;
  timestampKey: keyof ReturnType<typeof useT>["notificationsCopy"]["time"];
  unread: boolean;
};

type NotificationCopyKey = keyof ReturnType<
  typeof useT
>["notificationsCopy"]["items"];

const KIND_META: Record<
  NotificationKind,
  { icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
  alert: { icon: AlertTriangle, tone: "bg-destructive/15 text-destructive" },
  milestone: { icon: TrendingUp, tone: "bg-success/15 text-success" },
  digest: { icon: CheckCircle2, tone: "bg-primary/15 text-primary" },
  ai: { icon: Sparkles, tone: "bg-warning/15 text-warning" },
};

const SEED: Notification[] = [
  {
    id: "n1",
    kind: "alert",
    titleKey: "alertTitle",
    bodyKey: "alertBody",
    timestampKey: "twoMinutesAgo",
    unread: true,
  },
  {
    id: "n2",
    kind: "milestone",
    titleKey: "milestoneTitle",
    bodyKey: "milestoneBody",
    timestampKey: "oneHourAgo",
    unread: true,
  },
  {
    id: "n3",
    kind: "ai",
    titleKey: "aiTitle",
    bodyKey: "aiBody",
    timestampKey: "todayMorning",
    unread: true,
  },
  {
    id: "n4",
    kind: "digest",
    titleKey: "digestTitle",
    bodyKey: "digestBody",
    timestampKey: "yesterday",
    unread: false,
  },
];

export function NotificationsBell() {
  const t = useT();
  const [items, setItems] = React.useState<Notification[]>(SEED);
  const unreadCount = items.filter((n) => n.unread).length;

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success(t.notificationsCopy.markedRead, {
      description: t.notificationsCopy.markedReadDesc.replace(
        "{n}",
        String(unreadCount),
      ),
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={
            unreadCount
              ? `${t.notifications.title} (${t.notifications.unread.replace("{n}", String(unreadCount))})`
              : t.notifications.title
          }
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 ? (
            <>
              <span className="absolute right-1.5 top-1.5 grid h-3.5 min-w-3.5 animate-fade-in place-items-center rounded-full bg-primary px-1 text-[9px] font-semibold leading-none text-white shadow-[0_0_0_2px_hsl(var(--background))]">
                {unreadCount}
              </span>
              <span className="absolute right-1.5 top-1.5 h-3.5 w-3.5 animate-pulse-glow rounded-full bg-primary/40" />
            </>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-[320px] p-0"
      >
        <div className="flex items-center justify-between border-b border-border/60 px-3 py-2.5">
          <div>
            <p className="text-sm font-semibold">{t.notifications.title}</p>
            <p className="text-[11px] text-muted-foreground">
              {unreadCount > 0
                ? t.notifications.unread.replace("{n}", String(unreadCount))
                : t.notifications.empty}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-[11px]"
            onClick={markAllRead}
            disabled={unreadCount === 0}
          >
            {t.notifications.markAll}
          </Button>
        </div>
        <ol className="max-h-[360px] overflow-y-auto">
          {items.map((n) => {
            const Icon = KIND_META[n.kind].icon;
            return (
              <li
                key={n.id}
                className={cn(
                  "flex items-start gap-3 border-b border-border/40 px-3 py-2.5 last:border-b-0 transition-colors hover:bg-accent/40",
                  n.unread && "bg-primary/5",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md",
                    KIND_META[n.kind].tone,
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium leading-tight">
                    {t.notificationsCopy.items[n.titleKey]}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                    {t.notificationsCopy.items[n.bodyKey]}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t.notificationsCopy.time[n.timestampKey]}
                  </p>
                </div>
                {n.unread ? (
                  <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-primary" />
                ) : null}
              </li>
            );
          })}
        </ol>
        <div className="border-t border-border/60 px-3 py-2 text-center">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-full text-[11px]"
            onClick={() =>
              toast(t.notificationsCopy.prefsTitle, {
                description: t.notificationsCopy.prefsBody,
              })
            }
          >
            {t.notificationsCopy.prefsTitle}
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
