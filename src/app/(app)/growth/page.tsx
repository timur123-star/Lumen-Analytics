import type { Metadata } from "next";
import {
  ArrowUpRight,
  CalendarRange,
  Globe,
  Workflow,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

import {
  getAcquisitionSources,
  getCohorts,
  getDashboardData,
  getFunnel,
} from "@/lib/data";
import { formatCurrency, formatNumber } from "@/lib/utils";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UsersChart } from "@/components/charts/users-chart";
import { CohortTable } from "@/components/dashboard/cohort-table";
import { FunnelList } from "@/components/dashboard/funnel-list";
import { MetricsExportButton } from "@/components/dashboard/metrics-export-button";
import { MetricsAiButton } from "@/components/dashboard/metrics-ai-button";
import { KpiNumber } from "@/components/dashboard/kpi-number";
import { getServerDictionary } from "@/lib/i18n/dictionary";
import { format } from "@/lib/i18n/format";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.growthTitle,
    description: t.pageMeta.growthDescription,
  };
}

const RANGE = 90;

export default function GrowthPage() {
  const { t, locale } = getServerDictionary();
  const data = getDashboardData();
  const users = data.users.slice(-RANGE);
  const last30 = users.slice(-30);
  const signups30 = last30.reduce((acc, u) => acc + u.signups, 0);
  const churned30 = last30.reduce((acc, u) => acc + u.churned, 0);
  const netNew30 = signups30 - churned30;
  const cohorts = getCohorts();
  const funnel = getFunnel();
  const sources = getAcquisitionSources();
  const totalSourceMrr = sources.reduce((acc, s) => acc + s.mrr, 0);

  return (
    <div className="flex flex-col gap-8">
      <Breadcrumbs items={[{ label: t.sidebar.growth }]} />
      <PageHeader
        eyebrow={t.growthPage.eyebrow}
        title={t.growthPage.title}
        description={t.growthPage.description}
        actions={
          <>
            <Button variant="outline" size="sm">
              <CalendarRange className="h-4 w-4" />
              {t.ranges["90d"]}
            </Button>
            <MetricsExportButton
              filenamePrefix="lumen-growth"
              headers={[
                "date",
                "signups",
                "churned",
                "active",
                "total",
              ]}
              rows={users.map((u) => [
                u.date,
                u.signups,
                u.churned,
                u.active,
                u.total,
              ])}
            />
            <MetricsAiButton
              prompt={t.aiPrompts.growth}
            />
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          index={0}
          label={t.dashboard.kpiActive}
          icon={Users}
          value={<KpiNumber value={signups30} kind="count" />}
          delta={11.4}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
        />
        <KpiCard
          index={1}
          label={t.dashboard.cellNewMrr}
          icon={Target}
          value={<KpiNumber value={netNew30} kind="count" delay={80} />}
          delta={6.8}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
          hint={`${formatNumber(churned30, false, locale)} ${t.revenuePage.legendChurn}`}
        />
        <KpiCard
          index={2}
          label={t.growthPage.funnelPaid}
          icon={ArrowUpRight}
          value={<KpiNumber value={24} kind="percent" decimals={1} delay={160} />}
          delta={-7}
          deltaLabel={t.dashboard.kpiChurnDelta}
          positiveIsGood={false}
          hint={t.growthPage.cohortDesc}
        />
        <KpiCard
          index={3}
          label={t.growthPage.kpiNrr}
          icon={Sparkles}
          value={<KpiNumber value={112.4} kind="percent" decimals={1} delay={240} />}
          delta={1.2}
          deltaLabel={t.dashboard.kpiDeltaSuffix}
          hint={format(t.dashboard.kpiChurnHint, { nrr: "112.4%" })}
        />
      </section>

      <Card>
        <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{t.dashboard.growthTitle}</CardTitle>
            <CardDescription>
              {format(t.dashboard.growthDesc, { range: t.ranges["90d"] })}
            </CardDescription>
          </div>
          <Badge variant="success" className="self-start sm:self-auto">
            <ArrowUpRight className="h-3 w-3" />
            {format(t.dashboard.netBadge, { n: formatNumber(netNew30, false, locale) })}
          </Badge>
        </CardHeader>
        <CardContent>
          <UsersChart data={users} />
        </CardContent>
      </Card>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>{t.growthPage.cohortTitle}</CardTitle>
              <CardDescription>{t.growthPage.cohortDesc}</CardDescription>
            </div>
            <Badge variant="muted">M0 → M9</Badge>
          </CardHeader>
          <CardContent className="px-3 pb-4 sm:px-6">
            <CohortTable rows={cohorts} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Workflow className="h-4 w-4 text-primary" />
              {t.growthPage.funnelTitle}
            </CardTitle>
            <CardDescription>{t.growthPage.funnelDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <FunnelList steps={funnel} locale={locale} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              {t.growthPage.channelTitle}
            </CardTitle>
            <CardDescription>{t.growthPage.channelDesc}</CardDescription>
          </div>
          <Badge variant="success" className="self-start sm:self-auto">
            {formatCurrency(totalSourceMrr, { compact: true, locale })}/mo
          </Badge>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="px-2 py-2 font-medium">{t.activityPage.columnSource}</th>
                <th className="px-2 py-2 text-right font-medium">{t.growthPage.funnelVisit}</th>
                <th className="px-2 py-2 text-right font-medium">{t.growthPage.funnelSignup}</th>
                <th className="px-2 py-2 text-right font-medium">{t.customersPage.title}</th>
                <th className="px-2 py-2 text-right font-medium">CVR</th>
                <th className="px-2 py-2 text-right font-medium">{t.revenuePage.kpiMrr}</th>
                <th className="px-2 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => {
                const cvr = (s.customers / s.visitors) * 100;
                const share = (s.mrr / totalSourceMrr) * 100;
                return (
                  <tr
                    key={s.source}
                    className="border-b border-border/40 last:border-b-0"
                  >
                    <td className="px-2 py-2 text-xs font-medium">{s.source}</td>
                    <td className="px-2 py-2 text-right text-xs tabular-nums text-muted-foreground">
                      {formatNumber(s.visitors, false, locale)}
                    </td>
                    <td className="px-2 py-2 text-right text-xs tabular-nums text-muted-foreground">
                      {formatNumber(s.signups, false, locale)}
                    </td>
                    <td className="px-2 py-2 text-right text-xs tabular-nums">
                      {formatNumber(s.customers, false, locale)}
                    </td>
                    <td className="px-2 py-2 text-right text-xs tabular-nums">
                      {cvr.toFixed(1)}%
                    </td>
                    <td className="px-2 py-2 text-right text-xs font-semibold tabular-nums">
                      {formatCurrency(s.mrr, { locale })}
                    </td>
                    <td className="px-2 py-2">
                      <div className="ml-auto h-1.5 w-24 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-700"
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
