import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Globe,
  Mail,
  Plug,
  Receipt,
  Shield,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";

import { getCustomerById, getDashboardData } from "@/lib/data";
import {
  cn,
  formatCurrency,
  formatNumber,
  formatRelativeTime,
} from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { CustomerMrrChart } from "@/components/charts/customer-mrr-chart";
import { MetricsAiButton } from "@/components/dashboard/metrics-ai-button";
import { getServerDictionary } from "@/lib/i18n/dictionary";
import { format } from "@/lib/i18n/format";

type Props = {
  params: { id: string };
};

export function generateMetadata({ params }: Props): Metadata {
  const detail = getCustomerById(params.id);
  const { t } = getServerDictionary();
  if (!detail) {
    return { title: t.errors.notFoundTitle };
  }
  return {
    title: `${detail.customer.name} · ${detail.customer.company}`,
    description: `Health ${detail.health.label}, ${detail.customer.plan} plan, ${formatCurrency(
      detail.customer.mrr,
    )}/mo MRR.`,
  };
}

export function generateStaticParams() {
  return getDashboardData().customers.map((c) => ({ id: c.id }));
}

const STATUS_VARIANT = {
  active: "success",
  trialing: "default",
  paused: "warning",
  churned: "destructive",
} as const;

const HEALTH_COLOR = {
  excellent: "text-success",
  good: "text-success",
  watch: "text-warning",
  "at-risk": "text-destructive",
} as const;

const HEALTH_RING = {
  excellent: "stroke-success",
  good: "stroke-success",
  watch: "stroke-warning",
  "at-risk": "stroke-destructive",
} as const;

const INVOICE_VARIANT = {
  paid: "success",
  open: "default",
  failed: "destructive",
  refunded: "muted",
} as const;

function HealthRing({
  score,
  tone,
}: {
  score: number;
  tone: keyof typeof HEALTH_RING;
}) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="relative grid h-20 w-20 place-items-center">
      <svg viewBox="0 0 72 72" className="h-20 w-20 -rotate-90">
        <circle
          cx={36}
          cy={36}
          r={radius}
          strokeWidth={6}
          className="fill-none stroke-border/60"
        />
        <circle
          cx={36}
          cy={36}
          r={radius}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("fill-none transition-all", HEALTH_RING[tone])}
        />
      </svg>
      <span className="absolute text-lg font-semibold tabular-nums">
        {score}
      </span>
    </div>
  );
}

export default function CustomerDetailPage({ params }: Props) {
  const detail = getCustomerById(params.id);
  if (!detail) notFound();
  const { customer, health, ltv, arpu, events, mrrHistory, invoices, metrics } =
    detail;
  const { t, locale } = getServerDictionary();

  const initials = customer.name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const statusLabel = (status: typeof customer.status) =>
    status === "active"
      ? t.customerDetail.statusActive
      : status === "trialing"
        ? t.customerDetail.statusTrial
        : status === "paused"
          ? t.customerDetail.statusPaused
          : t.customerDetail.statusChurned;

  const integrationItems = [
    {
      name: t.customerDetail.integrationStripe,
      status: t.customerDetail.integrationStripeStatus,
    },
    {
      name: t.customerDetail.integrationPostgres,
      status: t.customerDetail.integrationPostgresStatus,
    },
    {
      name: t.customerDetail.integrationSegment,
      status: t.customerDetail.integrationSegmentStatus,
    },
    {
      name: t.customerDetail.integrationSlack,
      status: t.customerDetail.integrationSlackStatus,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="self-start text-muted-foreground"
      >
        <Link href="/customers">
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.customerDetail.backTo}
        </Link>
      </Button>

      <PageHeader
        eyebrow={format(t.customerDetail.customerLabel, { id: customer.id })}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-base font-semibold text-white">
              {initials}
            </span>
            {customer.name}
            <Badge
              variant={STATUS_VARIANT[customer.status]}
              className="text-[11px]"
            >
              {statusLabel(customer.status)}
            </Badge>
          </span>
        }
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" />
              {customer.company}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" />
              {customer.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              <span className="mr-0.5">{customer.flag}</span>
              {customer.country}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {format(t.customerDetail.joined, {
                date: new Date(customer.joined).toLocaleDateString(locale, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }),
              })}
            </span>
          </span>
        }
        actions={
          <>
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4" /> {t.customerDetail.actionEmail}
            </Button>
            <Button variant="outline" size="sm">
              <Shield className="h-4 w-4" /> {t.customerDetail.actionAccess}
            </Button>
            <MetricsAiButton
              label={t.customerDetail.actionAskAi}
              prompt={format(t.aiPrompts.customer, {
                id: customer.id,
                name: customer.name,
                company: customer.company,
              })}
            />
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {t.customerDetail.healthScore}
          </p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span
                className={cn(
                  "text-base font-semibold",
                  HEALTH_COLOR[health.label],
                )}
              >
                {t.customerDetail.healthLabel[health.label]}
              </span>
              <span className="text-xs text-muted-foreground">
                {t.customerDetail.healthHint}
              </span>
            </div>
            <HealthRing score={health.score} tone={health.label} />
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {t.customerDetail.planAndMrr}
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">
            {formatCurrency(customer.mrr, { locale })}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/90">{customer.plan}</span>{" "}
            · {t.customerDetail.billedMonthly}
          </p>
          <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-success">
            <TrendingUp className="h-3 w-3" />{" "}
            {format(t.customerDetail.arpu, { value: formatCurrency(arpu, { locale }) })}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {t.customerDetail.ltvTitle}
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">
            {formatCurrency(ltv, { compact: true, locale })}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t.customerDetail.ltvHint}
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            {format(t.customerDetail.invoicesPaid, {
              n: invoices.filter((i) => i.status === "paid").length,
            })}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {t.customerDetail.usage30}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {t.customerDetail.usageSessions}
              </p>
              <p className="text-base font-semibold tabular-nums">
                {formatNumber(metrics.sessions30d, false, locale)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {t.customerDetail.usageApi}
              </p>
              <p className="text-base font-semibold tabular-nums">
                {formatNumber(metrics.apiCalls30d, true, locale)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {t.customerDetail.usageSeats}
              </p>
              <p className="text-base font-semibold tabular-nums">
                {metrics.seats}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {t.customerDetail.usageIntegrations}
              </p>
              <p className="text-base font-semibold tabular-nums">
                {metrics.integrations}
              </p>
            </div>
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>{t.customerDetail.mrrChartTitle}</CardTitle>
            <CardDescription>
              {t.customerDetail.mrrChartDesc}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <CustomerMrrChart data={mrrHistory} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plug className="h-4 w-4 text-primary" />
              {t.customerDetail.integrationsTitle}
            </CardTitle>
            <CardDescription>
              {t.customerDetail.integrationsDesc}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {integrationItems
              .slice(0, Math.max(1, metrics.integrations + 1))
              .map((it) => (
                <div
                  key={it.name}
                  className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
                >
                  <span className="text-sm font-medium">{it.name}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <CheckCircle2 className="h-3 w-3 text-success" />
                    {it.status}
                  </span>
                </div>
              ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                {t.customerDetail.activityTitle}
              </CardTitle>
              <CardDescription>
                {t.customerDetail.activityDesc}
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link
                href={`/activity?q=${encodeURIComponent(customer.email)}`}
              >
                {t.common.viewAll} →
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {events.length > 0 ? (
              <ActivityFeed events={events} />
            ) : (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
                {t.customerDetail.activityEmpty}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-primary" />
              {t.customerDetail.invoicesTitle}
            </CardTitle>
            <CardDescription>
              {t.customerDetail.invoicesDesc}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1.5">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-xs font-medium">
                    {inv.number}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {formatRelativeTime(inv.date, locale)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold tabular-nums">
                    {formatCurrency(inv.amount, { locale })}
                  </span>
                  <Badge variant={INVOICE_VARIANT[inv.status]}>
                    {inv.status === "failed" ? (
                      <XCircle className="h-3 w-3" />
                    ) : inv.status === "paid" ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <CreditCard className="h-3 w-3" />
                    )}
                    {t.customerDetail.invoiceStatus[inv.status]}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
