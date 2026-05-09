"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Download, Search, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";

import { cn, formatCurrency, formatRelativeTime } from "@/lib/utils";
import { downloadCsv, toCsv } from "@/lib/csv";
import type { ActivityEvent } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SortableTh,
  type SortDirection,
} from "@/components/dashboard/sortable-th";
import { useLocale } from "@/components/locale-provider";
import { format } from "@/lib/i18n/format";

const STATUS_VARIANT: Record<
  ActivityEvent["status"],
  "default" | "success" | "warning" | "destructive" | "muted"
> = {
  info: "default",
  success: "success",
  warning: "warning",
  danger: "destructive",
};

type SortKey = "type" | "user" | "plan" | "amount" | "source" | "timestamp";

export function ActivityTable({ events }: { events: ActivityEvent[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const { t, locale } = useLocale();
  const TYPE_LABELS = t.activityFeed.labels as Record<ActivityEvent["type"], string>;

  const [query, setQuery] = React.useState(params.get("q") ?? "");
  const [type, setType] = React.useState<string>(params.get("type") ?? "all");
  const [source, setSource] = React.useState<string>(params.get("source") ?? "all");
  const [sortKey, setSortKey] = React.useState<SortKey>(
    (params.get("sort") as SortKey) ?? "timestamp",
  );
  const [sortDir, setSortDir] = React.useState<SortDirection>(
    (params.get("dir") as SortDirection) ?? "desc",
  );

  React.useEffect(() => {
    const next = new URLSearchParams(params.toString());
    const set = (key: string, value: string, fallback: string) => {
      if (!value || value === fallback) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    };
    set("q", query, "");
    set("type", type, "all");
    set("source", source, "all");
    set("sort", sortKey, "timestamp");
    set("dir", sortDir, "desc");
    const search = next.toString();
    const current = params.toString();
    const base =
      typeof window === "undefined" ? "/activity" : window.location.pathname;
    if (search !== current) {
      router.replace(search ? `${base}?${search}` : base, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, type, source, sortKey, sortDir]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = events.filter((event) => {
      if (type !== "all" && event.type !== type) return false;
      if (source !== "all" && event.source !== source) return false;
      if (!q) return true;
      return (
        event.user.name.toLowerCase().includes(q) ||
        event.user.email.toLowerCase().includes(q) ||
        TYPE_LABELS[event.type].toLowerCase().includes(q) ||
        (event.plan?.toLowerCase().includes(q) ?? false)
      );
    });
    const direction = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortKey) {
        case "type":
          return TYPE_LABELS[a.type].localeCompare(TYPE_LABELS[b.type]) * direction;
        case "user":
          return a.user.name.localeCompare(b.user.name) * direction;
        case "plan":
          return ((a.plan ?? "") as string).localeCompare(
            (b.plan ?? "") as string,
          ) * direction;
        case "amount":
          return ((a.amount ?? 0) - (b.amount ?? 0)) * direction;
        case "source":
          return a.source.localeCompare(b.source) * direction;
        case "timestamp":
        default:
          return (
            (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) *
            direction
          );
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, query, type, source, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir(key === "timestamp" || key === "amount" ? "desc" : "asc");
      return;
    }
    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
  }

  function resetFilters() {
    setQuery("");
    setType("all");
    setSource("all");
  }

  function handleExport() {
    const csv = toCsv(filtered, [
      { header: "Timestamp", accessor: (e) => new Date(e.timestamp).toISOString() },
      { header: "Event", accessor: (e) => TYPE_LABELS[e.type] },
      { header: "Status", accessor: (e) => e.status },
      { header: "Customer", accessor: (e) => e.user.name },
      { header: "Email", accessor: (e) => e.user.email },
      { header: "Plan", accessor: (e) => e.plan ?? "" },
      { header: "Amount (USD)", accessor: (e) => e.amount ?? "" },
      { header: "Source", accessor: (e) => e.source },
    ]);
    downloadCsv(`lumen-activity-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    toast.success(t.activityPage.exportToast, {
      description: format(t.activityPage.exportToastDesc, {
        n: filtered.length.toLocaleString(),
      }),
    });
  }

  const hasFilters =
    query.trim().length > 0 || type !== "all" || source !== "all";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.activityPage.searchPlaceholder}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="h-10 w-[160px] sm:w-[180px]">
              <SelectValue placeholder={t.activityPage.columnType} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.activityPage.filterAll}</SelectItem>
              {Object.entries(TYPE_LABELS).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={source} onValueChange={setSource}>
            <SelectTrigger className="h-10 w-[140px] sm:w-[160px]">
              <SelectValue placeholder={t.activityPage.columnSource} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {t.activityPage.filterAllSources}
              </SelectItem>
              <SelectItem value="web">Web</SelectItem>
              <SelectItem value="ios">iOS</SelectItem>
              <SelectItem value="android">Android</SelectItem>
              <SelectItem value="api">API</SelectItem>
              <SelectItem value="stripe">Stripe</SelectItem>
            </SelectContent>
          </Select>
          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="hidden md:inline-flex"
            >
              {t.common.cancel}
            </Button>
          ) : null}
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10"
            aria-label={t.activityPage.savedViews}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
          >
            <Download className="h-4 w-4" />
            {t.customersPage.csvShort}
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="sticky top-0 z-10 bg-card/95 text-left text-[11px] uppercase tracking-wider text-muted-foreground backdrop-blur">
              <tr className="border-b border-border/60">
                <SortableTh
                  active={sortKey === "type"}
                  direction={sortDir}
                  onClick={() => toggleSort("type")}
                >
                  {t.activityPage.columnEvent}
                </SortableTh>
                <SortableTh
                  active={sortKey === "user"}
                  direction={sortDir}
                  onClick={() => toggleSort("user")}
                >
                  {t.activityPage.columnCustomer}
                </SortableTh>
                <SortableTh
                  active={sortKey === "plan"}
                  direction={sortDir}
                  onClick={() => toggleSort("plan")}
                >
                  {t.customersPage.columnPlan}
                </SortableTh>
                <SortableTh
                  active={sortKey === "amount"}
                  direction={sortDir}
                  onClick={() => toggleSort("amount")}
                >
                  {t.customersPage.columnMrr}
                </SortableTh>
                <SortableTh
                  active={sortKey === "source"}
                  direction={sortDir}
                  onClick={() => toggleSort("source")}
                >
                  {t.activityPage.columnSource}
                </SortableTh>
                <SortableTh
                  align="right"
                  active={sortKey === "timestamp"}
                  direction={sortDir}
                  onClick={() => toggleSort("timestamp")}
                >
                  {t.activityPage.columnTime}
                </SortableTh>
              </tr>
            </thead>
            <tbody>
              {filtered.map((event) => (
                <tr
                  key={event.id}
                  className="border-b border-border/40 last:border-b-0 transition-colors hover:bg-accent/40"
                >
                  <td className="px-4 py-3 align-middle">
                    <div className="flex items-center gap-2">
                      <Badge variant={STATUS_VARIANT[event.status]}>
                        {TYPE_LABELS[event.type]}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-[10px] font-semibold text-white">
                        {event.user.avatar}
                      </span>
                      <div className="flex flex-col leading-tight">
                        <span className="text-xs font-medium">
                          {event.user.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {event.user.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    {event.plan ? (
                      <span className="inline-flex items-center rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[11px] font-medium">
                        {event.plan}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 align-middle text-xs font-medium tabular-nums",
                      event.type === "invoice_failed" ||
                        event.type === "subscription_cancelled" ||
                        event.type === "subscription_downgraded"
                        ? "text-destructive"
                        : event.amount
                          ? "text-success"
                          : "text-muted-foreground",
                    )}
                  >
                    {typeof event.amount === "number"
                      ? formatCurrency(event.amount, { locale })
                      : "—"}
                  </td>
                  <td className="px-4 py-3 align-middle text-xs text-muted-foreground">
                    <span className="inline-flex items-center rounded-md border border-border/60 bg-background/60 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider">
                      {event.source}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right align-middle text-xs text-muted-foreground">
                    {formatRelativeTime(event.timestamp, locale)}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    {t.activityPage.empty}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
          <span>
            {format(t.activityPage.logDesc, {
              n: filtered.length.toLocaleString(),
              churn: "1.4",
            })}
          </span>
          <span className="hidden sm:inline">
            {t.activityFeed.empty}
          </span>
        </div>
      </div>
    </div>
  );
}
