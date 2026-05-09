import type { Metadata } from "next";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Users,
  AlertTriangle,
  Repeat,
  TrendingUp,
} from "lucide-react";

import { getDashboardData } from "@/lib/data";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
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
import { UsersChart } from "@/components/charts/users-chart";
import { ChurnChart } from "@/components/charts/churn-chart";
import { PlanShareChart } from "@/components/charts/plan-share-chart";
import { GeographyList } from "@/components/charts/geography-list";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { DateRangeSelector } from "@/components/dashboard/date-range-selector";
import { rangeLabel, rangeToDays } from "@/components/dashboard/date-range";
import { OnboardingChecklist } from "@/components/dashboard/onboarding-checklist";
import { MetricsExportButton } from "@/components/dashboard/metrics-export-button";
import { MetricsAiButton } from "@/components/dashboard/metrics-ai-button";
import { LiveClock } from "@/components/dashboard/live-clock";
import { KpiNumber } from "@/components/dashboard/kpi-number";
import { getServerDictionary } from "@/lib/i18n/dictionary";
import { format } from "@/lib/i18n/format";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.dashboardTitle,
    description: t.pageMeta.dashboardDescription,
  };
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams?: { range?: string };
}) {
  const data = getDashboardData();
  const { t, locale } = getServerDictionary();
  const rangeKey = searchParams?.range;
  const days = rangeToDays(rangeKey);
  const rangeLabelEn = rangeLabel(rangeKey);
  const rangeKeyResolved = (
    rangeKey === "12m" || rangeKey === "90d" || rangeKey === "7d"
      ? rangeKey
      : "30d"
  ) as "7d" | "30d" | "90d" | "12m";
  const label = t.ranges[rangeKeyResolved] ?? rangeLabelEn;
  const revenue = data.revenue.slice(-days);
  const users = data.users.slice(-days);
  const churnSeriesDays = Math.min(days, data.churn.length);
  const churn = data.churn.slice(-churnSeriesDays);

  const trendPoints = Math.min(14, revenue.length);
  const mrrTrend = revenue.slice(-trendPoints).map((p) => p.mrr);
  const usersTrend = users.slice(-trendPoints).map((p) => p.active);
  const churnTrend = churn
    .slice(-Math.min(trendPoints, churn.length))
    .map((p) => p.churnRate);
  const arpuTrend = revenue
    .slice(-trendPoints)
    .map((p, i) => p.mrr / users.slice(-trendPoints)[i].active);

  const newMrrSum = revenue.reduce((acc, p) => acc + p.newMrr, 0);
  const churnedMrrSum = revenue.reduce((acc, p) => acc + p.churnedMrr, 0);
  const netSignups = users.reduce(
    (acc, p) => acc + p.signups - p.churned,
    0,
  );

  // Compute period-over-period deltas for the New / Expansion / Churned MRR
  // tiles so they actually move when the user switches the date range.
  // Window: current `days` vs the equivalent prior window.
  const prevWindow = data.revenue.slice(-days * 2, -days);
  const prevNewMrrSum = prevWindow.reduce((acc, p) => acc + p.newMrr, 0);
  const prevChurnedMrrSum = prevWindow.reduce((acc, p) => acc + p.churnedMrr, 0);
  const pctChange = (curr: number, prev: number) => {
    if (!prev) return curr > 0 ? 100 : 0;
    return ((curr - prev) / prev) * 100;
  };
  // Expansion isn't tracked in the seeded series — model it as a fraction
  // of new MRR so the value still scales with the selected range.
  const expansionMrrSum = Math.round(newMrrSum * 0.32);
  const prevExpansionMrrSum = Math.round(prevNewMrrSum * 0.32);
  const newMrrDelta = pctChange(newMrrSum, prevNewMrrSum);
  const expansionDelta = pctChange(expansionMrrSum, prevExpansionMrrSum);
  // Churned MRR: lower is better, so flip the sign so the down-arrow shows
  // when churn grows period over period.
  const churnedMrrDelta = -pctChange(churnedMrrSum, prevChurnedMrrSum);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-3">
            <span>{format(t.dashboard.eyebrow, { range: label.toLowerCase() })}</span>
            <LiveClock className="hidden sm:inline-flex" />
          </span>
        }
        title={t.dashboard.title}
        description={t.dashboard.description}
        actions={
          <>
            <DateRangeSelector />
            <MetricsExportButton
              filenamePrefix="lumen-overview"
              headers={[
                "date",
                "mrr_usd",
                "arr_usd",
                "new_mrr_usd",
                "churned_mrr_usd",
                "signups",
                "churned_users",
                "active_users",
                "churn_rate_pct",
                "nrr_pct",
              ]}
              rows={revenue.map((p, i) => [
                p.date,
                p.mrr,
                p.arr,
                p.newMrr,
                p.churnedMrr,
                users[i]?.signups ?? 0,
                users[i]?.churned ?? 0,
                users[i]?.active ?? 0,
                churn[i]?.churnRate ?? "",
                churn[i]?.netRevenueRetention ?? "",
              ])}
            />
            <MetricsAiButton
              prompt={t.aiPrompts.dashboard}
            />
          </>
        }
      />

      <OnboardingChecklist />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          index={0}
          label={t.dashboard.kpiMrr}
          icon={Banknote}
          value={<KpiNumber value={data.kpis.mrr.value} kind="currency" />}
          delta={data.kpis.mrr.delta}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
          hint={format(t.dashboard.kpiMrrHint, {
            arr: formatCurrency(data.kpis.mrr.value * 12, { compact: true, locale }),
          })}
          trend={mrrTrend}
        />
        <KpiCard
          index={1}
          label={t.dashboard.kpiActive}
          icon={Users}
          value={<KpiNumber value={data.kpis.activeUsers.value} kind="count" delay={80} />}
          delta={data.kpis.activeUsers.delta}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
          hint={format(t.dashboard.kpiActiveHint, {
            n: formatNumber(users[users.length - 1].signups, false, locale),
          })}
          trend={usersTrend}
        />
        <KpiCard
          index={2}
          label={t.dashboard.kpiChurn}
          icon={AlertTriangle}
          value={
            <KpiNumber
              value={data.kpis.churnRate.value}
              kind="percent"
              decimals={2}
              delay={160}
            />
          }
          delta={data.kpis.churnRate.delta}
          deltaLabel={t.dashboard.kpiChurnDelta}
          positiveIsGood={false}
          hint={format(t.dashboard.kpiChurnHint, {
            nrr: `${data.kpis.nrr.value.toFixed(1)}%`,
          })}
          trend={churnTrend}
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
          trend={arpuTrend}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>{t.dashboard.revenueTitle}</CardTitle>
            <CardDescription>
              {format(t.dashboard.revenueDesc, { range: label.toLowerCase() })}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <RevenueChartTabs
              data={revenue}
              labels={{
                mrr: t.dashboard.tabMrr,
                arr: t.dashboard.tabArr,
                net: t.dashboard.tabNet,
              }}
            />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  label: t.dashboard.kpiMrr,
                  value: formatCurrency(data.kpis.mrr.value, { locale }),
                  delta: data.kpis.mrr.delta,
                },
                {
                  label: t.dashboard.cellNewMrr,
                  value: formatCurrency(newMrrSum, { locale }),
                  delta: newMrrDelta,
                },
                {
                  label: t.dashboard.cellExpansion,
                  value: formatCurrency(expansionMrrSum, { locale }),
                  delta: expansionDelta,
                },
                {
                  label: t.dashboard.cellChurnedMrr,
                  value: formatCurrency(churnedMrrSum, { locale }),
                  delta: churnedMrrDelta,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-border/60 bg-card/60 p-3"
                >
                  <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-1 text-base font-semibold tabular-nums">
                    {item.value}
                  </p>
                  <p
                    className={
                      item.delta >= 0
                        ? "mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium text-success"
                        : "mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium text-destructive"
                    }
                  >
                    {item.delta >= 0 ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {formatPercent(item.delta, 1)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>{t.dashboard.planTitle}</CardTitle>
              <CardDescription>{t.dashboard.planDesc}</CardDescription>
            </div>
            <Badge variant="muted">
              {format(t.dashboard.planMrrBadge, {
                mrr: formatCurrency(data.kpis.mrr.value, { compact: true, locale }),
              })}
            </Badge>
          </CardHeader>
          <CardContent>
            <PlanShareChart data={data.plans} />
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>{t.dashboard.growthTitle}</CardTitle>
              <CardDescription>
                {format(t.dashboard.growthDesc, { range: label.toLowerCase() })}
              </CardDescription>
            </div>
            <Badge variant="success" className="hidden sm:inline-flex">
              <TrendingUp className="h-3 w-3" />
              {format(t.dashboard.netBadge, { n: formatNumber(netSignups, false, locale) })}
            </Badge>
          </CardHeader>
          <CardContent>
            <UsersChart data={users} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.churnTitle}</CardTitle>
            <CardDescription>{t.dashboard.churnDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChurnChart data={churn} />
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2 w-3 rounded-full bg-destructive" />
                {t.dashboard.legendChurn}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2 w-3 rounded-full bg-success" />
                {t.dashboard.legendNrr}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>{t.dashboard.activityTitle}</CardTitle>
              <CardDescription>{t.dashboard.activityDesc}</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <a href="/activity">{t.common.viewAll} →</a>
            </Button>
          </CardHeader>
          <CardContent>
            <ActivityFeed events={data.activity} limit={8} />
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
    </div>
  );
}
