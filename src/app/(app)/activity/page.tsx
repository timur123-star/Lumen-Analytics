import type { Metadata } from "next";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { getActivityHeatmap, getDashboardData } from "@/lib/data";
import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { ActivityTable } from "@/components/dashboard/activity-table";
import { ActivityHeatmap } from "@/components/charts/activity-heatmap";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn, formatNumber } from "@/lib/utils";
import { getServerDictionary } from "@/lib/i18n/dictionary";
import { format } from "@/lib/i18n/format";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.activityTitle,
    description: t.pageMeta.activityDescription,
  };
}

export default function ActivityPage() {
  const data = getDashboardData();
  const { activity, kpis } = data;
  const { t, locale } = getServerDictionary();
  // Use the seeded `generatedAt` anchor as "now" so the relative windows
  // line up with the data — Date.now() drifts away from the anchor.
  const now = new Date(data.generatedAt).getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  const todayCount = activity.filter(
    (e) => now - new Date(e.timestamp).getTime() < dayMs,
  ).length;
  const yesterdayCount = activity.filter((e) => {
    const diff = now - new Date(e.timestamp).getTime();
    return diff >= dayMs && diff < 2 * dayMs;
  }).length;
  const trendDelta =
    yesterdayCount > 0
      ? ((todayCount - yesterdayCount) / yesterdayCount) * 100
      : todayCount > 0
        ? 100
        : 0;
  const trendSign = trendDelta >= 0 ? "+" : "";
  const trendIsUp = trendDelta >= 0;
  const failed = activity.filter((e) => e.status === "danger").length;
  const success = activity.filter((e) => e.status === "success").length;

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: t.sidebar.activity }]} />
      <PageHeader
        eyebrow={t.activityPage.eyebrow}
        title={t.activityPage.title}
        description={t.activityPage.description}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.activityPage.statLast24}
            </CardDescription>
            <CardTitle className="text-2xl">
              {format(t.activityPage.statEventsCount, {
                n: formatNumber(todayCount, false, locale),
              })}
            </CardTitle>
          </CardHeader>
          <CardContent
            className={cn(
              "pt-0 text-xs",
              trendIsUp ? "text-success" : "text-destructive",
            )}
          >
            <span className="inline-flex items-center gap-1">
              {trendIsUp ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {format(t.activityPage.statTrend, {
                delta: `${trendSign}${trendDelta.toFixed(1)}`,
              })}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.activityPage.statSuccess}
            </CardDescription>
            <CardTitle className="text-2xl">
              {format(t.activityPage.statEventsCount, {
                n: formatNumber(success, false, locale),
              })}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {t.activityPage.statSuccessDesc}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
              {t.activityPage.statNeedsAttention}
            </CardDescription>
            <CardTitle className="text-2xl text-destructive">
              {format(t.activityPage.statAlertsCount, {
                n: formatNumber(failed, false, locale),
              })}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            {t.activityPage.statNeedsAttentionDesc}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>{t.activityPage.volumeTitle}</CardTitle>
          <CardDescription>{t.activityPage.volumeDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityHeatmap data={getActivityHeatmap()} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>{t.activityPage.logTitle}</CardTitle>
          <CardDescription>
            {format(t.activityPage.logDesc, {
              n: formatNumber(activity.length, false, locale),
              churn: kpis.churnRate.value.toFixed(2),
            })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityTable events={activity} />
        </CardContent>
      </Card>
    </div>
  );
}
