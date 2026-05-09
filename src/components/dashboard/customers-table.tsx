"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Download, Search, SearchX } from "lucide-react";
import { toast } from "sonner";

import { formatCurrency } from "@/lib/utils";
import { downloadCsv, toCsv } from "@/lib/csv";
import type { Customer } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useT, useLocale } from "@/components/locale-provider";
import { format } from "@/lib/i18n/format";

const STATUS_VARIANT: Record<
  Customer["status"],
  "success" | "default" | "warning" | "destructive"
> = {
  active: "success",
  trialing: "default",
  paused: "warning",
  churned: "destructive",
};

type SortKey = "name" | "plan" | "status" | "country" | "mrr" | "joined";

export function CustomersTable({ customers }: { customers: Customer[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const t = useT();
  const { locale } = useLocale();
  const [query, setQuery] = React.useState(params.get("q") ?? "");
  const [status, setStatus] = React.useState<string>(params.get("status") ?? "all");
  const [plan, setPlan] = React.useState<string>(params.get("plan") ?? "all");
  const [sortKey, setSortKey] = React.useState<SortKey>(
    (params.get("sort") as SortKey) ?? "mrr",
  );
  const [sortDir, setSortDir] = React.useState<SortDirection>(
    (params.get("dir") as SortDirection) ?? "desc",
  );

  const allPlans = React.useMemo(
    () => Array.from(new Set(customers.map((c) => c.plan))).sort(),
    [customers],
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
    set("status", status, "all");
    set("plan", plan, "all");
    set("sort", sortKey, "mrr");
    set("dir", sortDir, "desc");
    const search = next.toString();
    const current = params.toString();
    const base =
      typeof window === "undefined" ? "/customers" : window.location.pathname;
    if (search !== current) {
      router.replace(search ? `${base}?${search}` : base, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, status, plan, sortKey, sortDir]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = customers.filter((c) => {
      if (status !== "all" && c.status !== status) return false;
      if (plan !== "all" && c.plan !== plan) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.plan.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
      );
    });
    const direction = sortDir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortKey) {
        case "name":
          return a.name.localeCompare(b.name) * direction;
        case "plan":
          return a.plan.localeCompare(b.plan) * direction;
        case "status":
          return a.status.localeCompare(b.status) * direction;
        case "country":
          return a.country.localeCompare(b.country) * direction;
        case "joined":
          return (
            (new Date(a.joined).getTime() - new Date(b.joined).getTime()) *
            direction
          );
        case "mrr":
        default:
          return (a.mrr - b.mrr) * direction;
      }
    });
  }, [customers, query, status, plan, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir(key === "mrr" || key === "joined" ? "desc" : "asc");
      return;
    }
    setSortDir((d) => (d === "asc" ? "desc" : "asc"));
  }

  function handleExport() {
    const csv = toCsv(filtered, [
      { header: "Name", accessor: (c) => c.name },
      { header: "Email", accessor: (c) => c.email },
      { header: "Company", accessor: (c) => c.company },
      { header: "Plan", accessor: (c) => c.plan },
      { header: "Status", accessor: (c) => c.status },
      { header: "Country", accessor: (c) => c.country },
      { header: "MRR (USD)", accessor: (c) => c.mrr },
      { header: "Joined", accessor: (c) => c.joined },
    ]);
    downloadCsv(`lumen-customers-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    toast.success(t.customersPage.exportToast, {
      description: format(t.customersPage.exportToastDesc, {
        n: filtered.length.toLocaleString(),
      }),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.customersPage.searchPlaceholder2}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={plan} onValueChange={setPlan}>
            <SelectTrigger className="h-10 w-[140px]">
              <SelectValue placeholder={t.customersPage.filterPlanLabel} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.customersPage.filterAllPlans}</SelectItem>
              {allPlans.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-10 w-[160px]">
              <SelectValue placeholder={t.customersPage.filterStatusLabel} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.customersPage.filterStatusAll}</SelectItem>
              <SelectItem value="active">{t.customersPage.statusActive}</SelectItem>
              <SelectItem value="trialing">{t.customersPage.statusTrial}</SelectItem>
              <SelectItem value="paused">{t.customersPage.statusPaused}</SelectItem>
              <SelectItem value="churned">{t.customersPage.statusChurned}</SelectItem>
            </SelectContent>
          </Select>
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

      <div className="card-glow overflow-hidden rounded-2xl border border-border/70 bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="sticky top-0 z-10 bg-card/95 text-left text-[11px] uppercase tracking-wider text-muted-foreground backdrop-blur">
              <tr className="border-b border-border/60">
                <SortableTh
                  active={sortKey === "name"}
                  direction={sortDir}
                  onClick={() => toggleSort("name")}
                >
                  {t.customersPage.columnCustomer}
                </SortableTh>
                <SortableTh
                  active={sortKey === "plan"}
                  direction={sortDir}
                  onClick={() => toggleSort("plan")}
                >
                  {t.customersPage.columnPlan}
                </SortableTh>
                <SortableTh
                  active={sortKey === "status"}
                  direction={sortDir}
                  onClick={() => toggleSort("status")}
                >
                  {t.customersPage.columnStatus}
                </SortableTh>
                <SortableTh
                  active={sortKey === "country"}
                  direction={sortDir}
                  onClick={() => toggleSort("country")}
                >
                  {t.customersPage.columnCountry}
                </SortableTh>
                <SortableTh
                  align="right"
                  active={sortKey === "mrr"}
                  direction={sortDir}
                  onClick={() => toggleSort("mrr")}
                >
                  {t.customersPage.columnMrr}
                </SortableTh>
                <SortableTh
                  align="right"
                  active={sortKey === "joined"}
                  direction={sortDir}
                  onClick={() => toggleSort("joined")}
                >
                  {t.customersPage.columnJoined}
                </SortableTh>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, idx) => (
                <tr
                  key={c.id}
                  className="group animate-fade-in-up border-b border-border/40 transition-colors last:border-b-0 hover:bg-accent/40"
                  style={{ animationDelay: `${Math.min(idx, 12) * 30}ms` }}
                >
                  <td className="px-4 py-3 align-middle">
                    <Link
                      href={`/customers/${c.id}`}
                      className="flex items-center gap-3"
                    >
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-[11px] font-semibold text-white">
                        {c.name
                          .split(" ")
                          .map((part) => part[0])
                          .filter(Boolean)
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </span>
                      <div className="flex flex-col leading-tight">
                        <span className="text-xs font-medium underline-offset-2 group-hover:underline">
                          {c.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {c.email}
                        </span>
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <span className="inline-flex items-center rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[11px] font-medium">
                      {c.plan}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <Badge variant={STATUS_VARIANT[c.status]}>
                      {c.status === "active"
                        ? t.customersPage.statusActive
                        : c.status === "trialing"
                          ? t.customersPage.statusTrial
                          : c.status === "paused"
                            ? t.customersPage.statusPaused
                            : t.customersPage.statusChurned}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 align-middle text-xs">
                    <span className="mr-1.5">{c.flag}</span>
                    {c.country}
                  </td>
                  <td className="px-4 py-3 text-right align-middle text-xs font-semibold tabular-nums">
                    {formatCurrency(c.mrr, { locale })}
                  </td>
                  <td className="px-4 py-3 text-right align-middle text-xs text-muted-foreground">
                    <Link
                      href={`/customers/${c.id}`}
                      className="inline-flex items-center justify-end gap-1 hover:text-foreground"
                    >
                      {new Date(c.joined).toLocaleDateString(locale, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 text-center">
                      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-border/60 bg-muted/40">
                        <SearchX
                          className="h-6 w-6 text-muted-foreground"
                          aria-hidden
                        />
                        <span className="absolute -inset-1 rounded-2xl bg-primary/10 opacity-50 blur-xl" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                          {t.customersPage.emptyTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {t.customersPage.emptyHint}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setQuery("");
                          setStatus("all");
                          setPlan("all");
                        }}
                      >
                        {t.customersPage.clearFilters}
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-border/60 bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
          <span>
            {format(t.customersPage.sumLine, {
              shown: filtered.length,
              total: customers.length,
            })}
          </span>
          <span className="hidden sm:inline">
            {t.customersPage.sumSubLine}
          </span>
        </div>
      </div>
    </div>
  );
}
