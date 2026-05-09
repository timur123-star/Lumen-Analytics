"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  Users,
  Settings,
  Sparkles,
  Wallet,
  Target,
  HelpCircle,
  Receipt,
  UserPlus,
  KeyRound,
  Webhook,
  ShieldAlert,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { LumenWordmark } from "@/components/lumen-mark";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/components/locale-provider";

type IconType = React.ComponentType<{ className?: string }>;

type NavItem = {
  href: string;
  labelKey: keyof ReturnType<typeof useT>["sidebar"];
  icon: IconType;
  badge?: "live" | "beta";
};

type NavGroup = {
  groupKey: keyof ReturnType<typeof useT>["sidebar"];
  items: NavItem[];
};

const NAV: NavGroup[] = [
  {
    groupKey: "workspace",
    items: [
      { href: "/dashboard", labelKey: "overview", icon: LayoutDashboard },
      { href: "/activity", labelKey: "activity", icon: Activity, badge: "live" },
      { href: "/customers", labelKey: "customers", icon: Users },
      { href: "/team", labelKey: "team", icon: UserPlus },
    ],
  },
  {
    groupKey: "insights",
    items: [
      { href: "/revenue", labelKey: "revenue", icon: Wallet },
      { href: "/growth", labelKey: "growth", icon: Target },
      { href: "/insights", labelKey: "aiInsights", icon: Sparkles },
    ],
  },
  {
    groupKey: "operations",
    items: [
      { href: "/developers", labelKey: "developers", icon: KeyRound },
      { href: "/webhooks", labelKey: "webhooks", icon: Webhook },
      { href: "/audit", labelKey: "audit", icon: ShieldAlert },
    ],
  },
  {
    groupKey: "account",
    items: [
      { href: "/billing", labelKey: "billing", icon: Receipt },
      { href: "/settings", labelKey: "settings", icon: Settings },
      { href: "/help", labelKey: "help", icon: HelpCircle },
    ],
  },
];

export function DashboardSidebar({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  const t = useT();
  return (
    <aside
      className={cn(
        "flex h-full w-64 shrink-0 flex-col gap-6 border-r border-border/70 bg-card/40 px-4 py-5",
        className,
      )}
    >
      <Link
        href="/dashboard"
        className="flex items-center gap-2 px-1"
        onClick={onNavigate}
      >
        <LumenWordmark size={28} />
      </Link>

      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto pr-1">
        {NAV.map((group) => (
          <div key={group.groupKey} className="flex flex-col gap-1">
            <p className="px-2 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {t.sidebar[group.groupKey]}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const label = t.sidebar[item.labelKey];
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname?.startsWith(item.href));
              const badgeText =
                item.badge === "live"
                  ? t.common.live
                  : item.badge === "beta"
                  ? t.common.beta
                  : null;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary/12 text-foreground shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.18)]"
                      : "text-muted-foreground hover:translate-x-0.5 hover:bg-accent hover:text-foreground",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 transition-all duration-200",
                      isActive ? "text-primary opacity-100" : "opacity-80 group-hover:opacity-100",
                    )}
                  />
                  <span className="flex-1 truncate">{label}</span>
                  {badgeText ? (
                    <Badge
                      variant={item.badge === "live" ? "success" : "secondary"}
                      className="px-1.5 py-0 text-[9px] uppercase tracking-wider"
                    >
                      {badgeText}
                    </Badge>
                  ) : null}
                  <span
                    className={cn(
                      "absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-primary transition-all duration-200",
                      isActive
                        ? "opacity-100"
                        : "opacity-0 group-hover:opacity-50",
                    )}
                  />
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="rounded-xl border border-border/70 bg-gradient-to-br from-primary/15 via-background to-background p-4">
        <p className="text-xs font-medium text-foreground">
          {t.sidebar.upsellTitle}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {t.sidebar.upsellBody}
        </p>
        <Link
          href="/settings#integrations"
          className="mt-3 inline-flex text-xs font-medium text-primary hover:underline"
          onClick={onNavigate}
        >
          {t.sidebar.upsellCta}
        </Link>
      </div>
    </aside>
  );
}
