"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, Search, ShieldAlert, Users, Zap } from "lucide-react";

import { useT, useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { downloadCsv, toCsv } from "@/lib/csv";
import { cn, formatNumber } from "@/lib/utils";

export type AuditEventKey =
  | "member_invited"
  | "member_removed"
  | "role_changed"
  | "api_key_created"
  | "api_key_revoked"
  | "webhook_added"
  | "webhook_removed"
  | "webhook_secret_rotated"
  | "sign_in_success"
  | "sign_in_failed"
  | "billing_updated"
  | "export_csv"
  | "settings_updated";

export type Severity = "high" | "medium" | "low" | "info";

export type AuditEntry = {
  id: string;
  actor: string;
  actorEmail: string;
  initials: string;
  event: AuditEventKey;
  target: string;
  ip: string;
  severity: Severity;
  minutesAgo: number;
};

export type TimelinePoint = {
  day: string;
  count: number;
};

function relativeTime(
  minutes: number,
  t: ReturnType<typeof useT>["auditPage"],
  formatStr: ReturnType<typeof useLocale>["format"],
) {
  if (minutes < 2) return t.just;
  if (minutes < 60) return formatStr(t.minutesAgo, { n: minutes });
  if (minutes < 60 * 24)
    return formatStr(t.hoursAgo, { n: Math.round(minutes / 60) });
  return formatStr(t.daysAgo, { n: Math.round(minutes / (60 * 24)) });
}

function severityVariant(s: Severity): "destructive" | "warning" | "muted" {
  if (s === "high") return "destructive";
  if (s === "medium" || s === "low") return "warning";
  return "muted";
}

export function AuditBoard({
  entries,
  timeline,
}: {
  entries: AuditEntry[];
  timeline: TimelinePoint[];
}) {
  const t = useT();
  const { format, locale } = useLocale();
  const [query, setQuery] = React.useState("");
  const [actor, setActor] = React.useState<string>("__all__");
  const [event, setEvent] = React.useState<string>("__all__");
  const [severity, setSeverity] = React.useState<string>("__all__");

  const actors = React.useMemo(() => {
    const set = new Set(entries.map((e) => e.actor));
    return Array.from(set);
  }, [entries]);

  const eventKeys = React.useMemo(() => {
    const set = new Set(entries.map((e) => e.event));
    return Array.from(set);
  }, [entries]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (actor !== "__all__" && e.actor !== actor) return false;
      if (event !== "__all__" && e.event !== event) return false;
      if (severity !== "__all__" && e.severity !== severity) return false;
      if (!q) return true;
      const haystack = [
        e.actor,
        e.actorEmail,
        e.target,
        e.ip,
        t.auditPage.eventLabels[e.event],
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [entries, query, actor, event, severity, t]);

  const totalCount = entries.length;
  const highCount = entries.filter((e) => e.severity === "high").length;
  const actorCount = actors.length;

  function handleExport() {
    const csv = toCsv(filtered, [
      { header: "time_minutes_ago", accessor: (e) => e.minutesAgo },
      { header: "actor", accessor: (e) => e.actor },
      { header: "actor_email", accessor: (e) => e.actorEmail },
      {
        header: "event",
        accessor: (e) => t.auditPage.eventLabels[e.event],
      },
      { header: "target", accessor: (e) => e.target },
      { header: "ip", accessor: (e) => e.ip },
      { header: "severity", accessor: (e) => e.severity },
    ]);
    downloadCsv(`lumen-audit-log-${Date.now()}.csv`, csv);
    toast(t.auditPage.exportToast, {
      description: format(t.auditPage.exportToastDesc, { n: filtered.length }),
    });
  }

  function severityLabel(s: Severity) {
    return s === "high"
      ? t.auditPage.severityHigh
      : s === "medium"
        ? t.auditPage.severityMedium
        : s === "low"
          ? t.auditPage.severityLow
          : t.auditPage.severityInfo;
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.auditPage.statTotal}
            </CardDescription>
            <CardTitle className="flex items-center gap-2 text-2xl tabular-nums">
              <Zap className="h-5 w-5 text-primary" />
              {formatNumber(totalCount, false, locale)}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {t.auditPage.statTotalHint}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.auditPage.statHigh}
            </CardDescription>
            <CardTitle className="flex items-center gap-2 text-2xl tabular-nums">
              <ShieldAlert className="h-5 w-5 text-destructive" />
              {formatNumber(highCount, false, locale)}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {t.auditPage.statHighHint}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.auditPage.statActors}
            </CardDescription>
            <CardTitle className="flex items-center gap-2 text-2xl tabular-nums">
              <Users className="h-5 w-5 text-muted-foreground" />
              {formatNumber(actorCount, false, locale)}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {t.auditPage.statActorsHint}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t.auditPage.timelineTitle}
          </CardTitle>
          <CardDescription>{t.auditPage.timelineDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={timeline}
                margin={{ top: 6, right: 4, left: 4, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="hsl(var(--border))"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  fontSize={10}
                  stroke="hsl(var(--muted-foreground))"
                  interval="preserveStartEnd"
                  minTickGap={20}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={10}
                  stroke="hsl(var(--muted-foreground))"
                  width={32}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: "hsl(var(--border))",
                    background: "hsl(var(--popover))",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <CardTitle className="text-base">{t.auditPage.title}</CardTitle>
            <CardDescription>{t.auditPage.description}</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            {t.auditPage.exportCsv}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2.5 pb-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.auditPage.searchPlaceholder}
                className="h-9 pl-8 text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 sm:flex sm:w-auto">
              <Select value={actor} onValueChange={setActor}>
                <SelectTrigger className="h-9 text-xs sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">
                    {t.auditPage.filterAllActors}
                  </SelectItem>
                  {actors.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={event} onValueChange={setEvent}>
                <SelectTrigger className="h-9 text-xs sm:w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">
                    {t.auditPage.filterAllEvents}
                  </SelectItem>
                  {eventKeys.map((k) => (
                    <SelectItem key={k} value={k}>
                      {t.auditPage.eventLabels[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger className="h-9 text-xs sm:w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">
                    {t.auditPage.filterAllSeverity}
                  </SelectItem>
                  <SelectItem value="high">
                    {t.auditPage.severityHigh}
                  </SelectItem>
                  <SelectItem value="medium">
                    {t.auditPage.severityMedium}
                  </SelectItem>
                  <SelectItem value="low">
                    {t.auditPage.severityLow}
                  </SelectItem>
                  <SelectItem value="info">
                    {t.auditPage.severityInfo}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr className="border-b border-border/60">
                  <th className="px-2 py-2 font-medium">
                    {t.auditPage.columnTime}
                  </th>
                  <th className="px-2 py-2 font-medium">
                    {t.auditPage.columnActor}
                  </th>
                  <th className="px-2 py-2 font-medium">
                    {t.auditPage.columnEvent}
                  </th>
                  <th className="px-2 py-2 font-medium">
                    {t.auditPage.columnTarget}
                  </th>
                  <th className="px-2 py-2 font-medium">
                    {t.auditPage.columnIp}
                  </th>
                  <th className="px-2 py-2 text-right font-medium">
                    {t.auditPage.columnSeverity}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-2 py-10 text-center text-xs text-muted-foreground"
                    >
                      {t.auditPage.empty}
                    </td>
                  </tr>
                ) : (
                  filtered.map((e) => (
                    <tr
                      key={e.id}
                      className="border-b border-border/40 last:border-b-0"
                    >
                      <td className="px-2 py-2.5 text-xs tabular-nums text-muted-foreground">
                        {relativeTime(e.minutesAgo, t.auditPage, format)}
                      </td>
                      <td className="px-2 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-brand-400/40 to-brand-700/40 text-[10px] font-semibold">
                            {e.initials}
                          </span>
                          <div className="flex flex-col leading-tight">
                            <span className="text-xs font-medium">
                              {e.actor}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {e.actorEmail}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 text-xs">
                        <span className="font-medium">
                          {t.auditPage.eventLabels[e.event]}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 font-mono text-[11px] text-muted-foreground">
                        {e.target}
                      </td>
                      <td className="px-2 py-2.5 font-mono text-[11px] text-muted-foreground">
                        {e.ip}
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <Badge
                          variant={severityVariant(e.severity)}
                          className={cn("text-[10px]")}
                        >
                          {severityLabel(e.severity)}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
