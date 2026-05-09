import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Brain,
  Clock,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { getForecast, getInsights } from "@/lib/data";
import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { InsightCard } from "@/components/dashboard/insight-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ForecastChart } from "@/components/charts/forecast-chart";
import { AiChatTrigger } from "@/components/dashboard/ai-chat-trigger";
import { formatCurrency } from "@/lib/utils";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.insightsTitle,
    description: t.pageMeta.insightsDescription,
  };
}

export default function InsightsPage() {
  const { t, locale } = getServerDictionary();
  const SUGGESTIONS = [
    t.ai.suggestion1,
    t.ai.suggestion2,
    t.ai.suggestion3,
    t.ai.suggestion4,
  ];
  const insights = getInsights(t.insightsContent);
  const forecast = getForecast(30);
  const lastActual = forecast.find((p) => p.actual !== null && forecast.indexOf(p) === forecast.length - 31)?.forecast ??
    forecast[0]?.forecast ?? 0;
  const lastForecast = forecast[forecast.length - 1].forecast;
  const upper = forecast[forecast.length - 1].upper;
  const lower = forecast[forecast.length - 1].lower;
  const projectedDelta = ((lastForecast - lastActual) / Math.max(lastActual, 1)) * 100;

  return (
    <div className="flex flex-col gap-8">
      <Breadcrumbs items={[{ label: t.sidebar.aiInsights }]} />
      <PageHeader
        eyebrow={t.insightsPage.eyebrow}
        title={
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {t.insightsPage.title}
          </span>
        }
        description={t.insightsPage.description}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/activity">
                <Clock className="h-4 w-4" />
                {t.common.viewAll}
              </Link>
            </Button>
            <AiChatTrigger size="sm" variant="ai">
              <Brain className="h-4 w-4" />
              {t.insightsPage.askCta}
            </AiChatTrigger>
          </>
        }
      />

      <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-background to-background">
        <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              {t.insightsPage.askCta}
            </CardTitle>
            <CardDescription>
              {t.insightsPage.askDesc}
            </CardDescription>
          </div>
          <Badge variant="success" className="self-start sm:self-auto">
            <span className="inline-flex h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
            {t.ai.poweredBy}
          </Badge>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <AiChatTrigger
            className="flex h-12 items-center justify-start gap-2 rounded-xl border border-border/70 bg-background/80 px-3 text-left text-sm text-muted-foreground hover:border-primary/60 hover:text-foreground"
            variant="ghost"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="flex-1 truncate">
              {t.ai.placeholder}
            </span>
            <span className="hidden items-center gap-1 text-[10px] text-muted-foreground sm:inline-flex">
              <kbd className="inline-flex h-4 items-center rounded border border-border bg-muted px-1 text-[9px] font-medium">
                ⌘
              </kbd>
              <kbd className="inline-flex h-4 items-center rounded border border-border bg-muted px-1 text-[9px] font-medium">
                J
              </kbd>
            </span>
          </AiChatTrigger>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <AiChatTrigger
                key={s}
                prompt={s}
                variant="ghost"
                className="inline-flex h-auto items-center rounded-full border border-border/60 bg-background/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-primary/60 hover:text-foreground"
              >
                {s}
              </AiChatTrigger>
            ))}
          </div>
        </CardContent>
      </Card>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {insights.map((insight) => (
          <InsightCard key={insight.id} insight={insight} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                {t.insightsPage.forecastTitle}
              </CardTitle>
              <CardDescription>
                {t.insightsPage.forecastDesc}
              </CardDescription>
            </div>
            <Badge
              variant={projectedDelta >= 0 ? "success" : "destructive"}
              className="self-start sm:self-auto"
            >
              <ArrowUpRight className="h-3 w-3" />
              {projectedDelta >= 0 ? "+" : ""}
              {projectedDelta.toFixed(1)}%
            </Badge>
          </CardHeader>
          <CardContent>
            <ForecastChart data={forecast} />
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border border-border/60 bg-card/60 px-3 py-2">
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {t.insightsPage.forecastTitle}
                </p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums">
                  {formatCurrency(lastForecast, { compact: true, locale })}
                </p>
              </div>
              <div className="rounded-lg border border-border/60 bg-card/60 px-3 py-2">
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {t.insightsAnomalies.upper}
                </p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums text-success">
                  {formatCurrency(upper, { compact: true, locale })}
                </p>
              </div>
              <div className="rounded-lg border border-border/60 bg-card/60 px-3 py-2">
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {t.insightsAnomalies.lower}
                </p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums text-destructive">
                  {formatCurrency(lower, { compact: true, locale })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              {t.insightsPage.anomalyTitle}
            </CardTitle>
            <CardDescription>
              {t.insightsPage.anomalyDesc}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y divide-border/60">
              {t.insightsAnomalies.items.map((item, idx) => {
                const severity = (["alert", "good", "warning", "info"] as const)[idx] ?? "info";
                return { ...item, severity };
              }).map((row) => (
                <li
                  key={row.title}
                  className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span
                    className={
                      row.severity === "alert"
                        ? "mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-destructive"
                        : row.severity === "warning"
                          ? "mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-warning"
                          : row.severity === "good"
                            ? "mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-success"
                            : "mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    }
                  />
                  <div className="leading-tight">
                    <p className="text-xs font-medium">{row.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {row.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
