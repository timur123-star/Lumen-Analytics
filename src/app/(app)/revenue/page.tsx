import type { Metadata } from "next";
import {
  Banknote,
  CalendarRange,
  Coins,
  Repeat,
  TrendingUp,
} from "lucide-react";

import { getDashboardData, getTopCustomersByMrr } from "@/lib/data";
import { format } from "@/lib/i18n/format";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { KpiCard } from "@/components/dashboard/kpi-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RevenueChartTabs } from "@/components/charts/revenue-chart-tabs";
import { PlanShareChart } from "@/components/charts/plan-share-chart";
import { GeographyList } from "@/components/charts/geography-list";
import { MetricsExportButton } from "@/components/dashboard/metrics-export-button";
import { MetricsAiButton } from "@/components/dashboard/metrics-ai-button";
import { KpiNumber } from "@/components/dashboard/kpi-number";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.revenueTitle,
    description: t.pageMeta.revenueDescription,
  };
}

const RANGE = 90;

export default function RevenuePage() {
  const { t, locale } = getServerDictionary();
  const data = getDashboardData();
  const revenue = data.revenue.slice(-RANGE);
  const last30 = revenue.slice(-30);
  const prev30 = data.revenue.slice(-60, -30);
  const newMrr30 = last30.reduce((acc, p) => acc + p.newMrr, 0);
  const churnedMrr30 = last30.reduce((acc, p) => acc + p.churnedMrr, 0);
  const prevNewMrr30 = prev30.reduce((acc, p) => acc + p.newMrr, 0);
  const prevChurnedMrr30 = prev30.reduce((acc, p) => acc + p.churnedMrr, 0);
  // Expansion isn't tracked in the seeded series — derive a stable share of
  // new MRR so the figure still moves with the underlying data.
  const expansion30 = Math.round(newMrr30 * 0.32);
  const prevExpansion30 = Math.round(prevNewMrr30 * 0.32);
  const netNew30 = newMrr30 - churnedMrr30;
  const prevNetNew30 = prevNewMrr30 - prevChurnedMrr30;
  const pctChange = (curr: number, prev: number) => {
    if (!prev) return curr > 0 ? 100 : 0;
    return ((curr - prev) / prev) * 100;
  };
  const netNewDelta = pctChange(netNew30, prevNetNew30);
  const expansionDelta = pctChange(expansion30, prevExpansion30);
  const arr = data.kpis.mrr.value * 12;
  const top = getTopCustomersByMrr(8);
  const totalMrr = data.kpis.mrr.value;
  const mrrTrend = revenue.slice(-14).map((p) => p.mrr);

  return (
    <div className="flex flex-col gap-8">
      <Breadcrumbs items={[{ label: t.sidebar.revenue }]} />
      <PageHeader
        eyebrow={t.revenuePage.eyebrow}
        title={t.revenuePage.title}
        description={t.revenuePage.description}
        actions={
          <>
            <Button variant="outline" size="sm">
              <CalendarRange className="h-4 w-4" />
              {t.ranges["90d"]}
            </Button>
            <MetricsExportButton
              filenamePrefix="lumen-revenue"
              headers={[
                "date",
                "mrr_usd",
                "arr_usd",
                "new_mrr_usd",
                "churned_mrr_usd",
              ]}
              rows={revenue.map((p) => [
                p.date,
                p.mrr,
                p.arr,
                p.newMrr,
                p.churnedMrr,
              ])}
            />
            <MetricsAiButton
              prompt={t.aiPrompts.revenue}
            />
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          index={0}
          label={t.revenuePage.kpiMrr}
          icon={Banknote}
          value={<KpiNumber value={data.kpis.mrr.value} kind="currency" />}
          delta={data.kpis.mrr.delta}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
          hint={`${t.revenuePage.kpiArr} · ${formatCurrency(arr, { compact: true, locale })}`}
          trend={mrrTrend}
        />
        <KpiCard
          index={1}
          label={t.dashboard.cellNewMrr}
          icon={TrendingUp}
          value={<KpiNumber value={netNew30} kind="currency" delay={80} />}
          delta={netNewDelta}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
          hint={`+${formatCurrency(newMrr30, { compact: true, locale })} ${t.revenuePage.legendNew} · -${formatCurrency(churnedMrr30, { compact: true, locale })} ${t.revenuePage.legendChurn}`}
        />
        <KpiCard
          index={2}
          label={t.revenuePage.kpiExpansion}
          icon={Coins}
          value={<KpiNumber value={expansion30} kind="currency" delay={160} />}
          delta={expansionDelta}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
          hint={t.revenuePage.kpiExpansionHint}
        />
        <KpiCard
          index={3}
          label={t.dashboard.kpiArpu}
          icon={Repeat}
          value={<KpiNumber value={data.kpis.arpu.value} kind="currency" delay={240} />}
          delta={data.kpis.arpu.delta}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
          hint={format(t.dashboard.kpiArpuHint, {
            ltv: formatCurrency(data.kpis.ltv.value, { compact: true, locale }),
          })}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>{t.revenuePage.chartLineTitle}</CardTitle>
            <CardDescription>{t.revenuePage.chartLineDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChartTabs
              data={revenue}
              labels={{
                mrr: t.revenuePage.kpiMrr,
                arr: t.revenuePage.kpiArr,
                net: t.dashboard.tabNet,
              }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>{t.dashboard.planTitle}</CardTitle>
              <CardDescription>{t.dashboard.planDesc}</CardDescription>
            </div>
            <Badge variant="muted">
              {formatCurrency(totalMrr, { compact: true, locale })} {t.revenuePage.kpiMrr}
            </Badge>
          </CardHeader>
          <CardContent>
            <PlanShareChart data={data.plans} />
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>{t.revenuePage.chartTitle}</CardTitle>
            <CardDescription>{t.revenuePage.chartDesc}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {[
              {
                label: `${t.revenuePage.kpiMrr} ·`,
                value: revenue[revenue.length - 31]?.mrr ?? totalMrr,
                tone: "text-foreground",
                bar: "bg-muted",
              },
              {
                label: `+ ${t.revenuePage.legendNew}`,
                value: newMrr30,
                tone: "text-success",
                bar: "bg-success/30",
              },
              {
                label: `+ ${t.revenuePage.legendExpansion}`,
                value: expansion30,
                tone: "text-success",
                bar: "bg-success/20",
              },
              {
                label: `− ${t.revenuePage.legendChurn}`,
                value: -churnedMrr30,
                tone: "text-destructive",
                bar: "bg-destructive/30",
              },
              {
                label: t.revenuePage.kpiMrr,
                value: totalMrr,
                tone: "text-foreground",
                bar: "bg-primary/30",
              },
            ].map((step, i) => (
              <div
                key={step.label}
                className="group flex flex-col gap-2 rounded-xl border border-border/60 bg-card/60 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_18px_40px_-22px_hsl(var(--primary)/0.45)] animate-fade-in-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {step.label}
                </p>
                <p className={`text-base font-semibold tabular-nums ${step.tone}`}>
                  <KpiNumber
                    value={step.value}
                    kind="currency"
                    delay={i * 80}
                    duration={1100}
                  />
                </p>
                <div className={`h-1.5 w-full rounded-full ${step.bar}`} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.geoTitle}</CardTitle>
            <CardDescription>{t.dashboard.geoDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <GeographyList data={data.geography.slice(0, 6)} locale={locale} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{t.revenuePage.topTitle}</CardTitle>
            <CardDescription>{t.revenuePage.topDesc}</CardDescription>
          </div>
          <Badge variant="success" className="self-start sm:self-auto">
            {formatPercent(top.reduce((acc, c) => acc + c.contribution, 0) * 100, 1)}
            {" "}{t.revenuePage.topMrr}
          </Badge>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="px-2 py-2 font-medium">{t.revenuePage.topCustomer}</th>
                <th className="px-2 py-2 font-medium">{t.revenuePage.topPlan}</th>
                <th className="px-2 py-2 text-right font-medium">{t.revenuePage.topMrr}</th>
                <th className="px-2 py-2 text-right font-medium">{t.revenuePage.topDelta}</th>
              </tr>
            </thead>
            <tbody>
              {top.map((c) => (
                <tr key={c.id} className="border-b border-border/40 last:border-b-0">
                  <td className="px-2 py-2">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-[11px] font-semibold text-white">
                        {c.name
                          .split(" ")
                          .map((p) => p[0])
                          .filter(Boolean)
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </span>
                      <div className="leading-tight">
                        <p className="text-xs font-medium">{c.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {c.company} · {c.flag} {c.country}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-2">
                    <span className="inline-flex items-center rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[11px] font-medium">
                      {c.plan}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-right text-xs font-semibold tabular-nums">
                    {formatCurrency(c.mrr, { locale })}
                  </td>
                  <td className="px-2 py-2 text-right text-xs tabular-nums text-muted-foreground">
                    {(c.contribution * 100).toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Showing top {top.length} of {formatNumber(data.customers.length, false, locale)}{" "}
            customers · sorted by current MRR
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
