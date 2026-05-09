import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarRange,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Receipt,
  Rocket,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";

import { formatCurrency, formatNumber } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BillingExportButton,
  BillingReceiptButton,
  BillingUpdatePaymentButton,
  BillingYearlyButton,
} from "@/components/dashboard/billing-actions";
import { getServerDictionary } from "@/lib/i18n/dictionary";
import { format } from "@/lib/i18n/format";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.billingTitle,
    description: t.pageMeta.billingDescription,
  };
}

type PlanOption = {
  name: string;
  price: number;
  blurb: string;
  icon: React.ComponentType<{ className?: string }>;
  current?: boolean;
  recommended?: boolean;
};

const INVOICES: {
  id: string;
  number: string;
  date: string;
  amount: number;
  status: "paid" | "open" | "failed";
  period: string;
}[] = [
  {
    id: "in_1",
    number: "LMN-2026-0005",
    date: "2026-05-01",
    amount: 99,
    status: "paid",
    period: "May 1 – May 31, 2026",
  },
  {
    id: "in_2",
    number: "LMN-2026-0004",
    date: "2026-04-01",
    amount: 99,
    status: "paid",
    period: "Apr 1 – Apr 30, 2026",
  },
  {
    id: "in_3",
    number: "LMN-2026-0003",
    date: "2026-03-01",
    amount: 99,
    status: "paid",
    period: "Mar 1 – Mar 31, 2026",
  },
  {
    id: "in_4",
    number: "LMN-2026-0002",
    date: "2026-02-01",
    amount: 99,
    status: "paid",
    period: "Feb 1 – Feb 28, 2026",
  },
  {
    id: "in_5",
    number: "LMN-2026-0001",
    date: "2026-01-01",
    amount: 99,
    status: "paid",
    period: "Jan 1 – Jan 31, 2026",
  },
  {
    id: "in_6",
    number: "LMN-2025-0012",
    date: "2025-12-01",
    amount: 29,
    status: "paid",
    period: "Dec 1 – Dec 31, 2025 · Starter",
  },
];

const STATUS_TONE: Record<(typeof INVOICES)[number]["status"], string> = {
  paid: "success",
  open: "muted",
  failed: "destructive",
};

export default function BillingPage() {
  const { t, locale } = getServerDictionary();
  const usage = [
    { label: t.billingExtras.trackedCustomers, used: 1820, cap: 10_000 },
    { label: t.billingExtras.eventsPerMonth, used: 372_400, cap: 1_000_000 },
    { label: t.billingExtras.connectedSources, used: 5, cap: 8 },
  ];
  const planOptions: PlanOption[] = [
    {
      name: t.pricingPage.starter,
      price: 29,
      blurb: t.billingExtras.starterBlurb,
      icon: Zap,
    },
    {
      name: t.pricingPage.growth,
      price: 99,
      blurb: t.billingExtras.growthBlurb,
      icon: Rocket,
      current: true,
    },
    {
      name: t.pricingPage.scale,
      price: 299,
      blurb: t.billingExtras.scaleBlurb,
      icon: Shield,
      recommended: true,
    },
  ];
  const renewsOn = new Date(Date.UTC(2026, 5, 1));
  const renewsLabel = renewsOn.toLocaleDateString(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  const monthsOnGrowth = 5;
  const lifetimeSpend = INVOICES.reduce((acc, i) => acc + i.amount, 0);

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: t.sidebar.billing }]} />
      <PageHeader
        eyebrow={t.billingPage.eyebrow}
        title={t.billingPage.title}
        description={t.billingPage.description}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/pricing">
                <ExternalLink className="h-4 w-4" />
                {t.billingPage.compareTitle}
              </Link>
            </Button>
            <Button size="sm" variant="ai" asChild>
              <Link href="/pricing">
                <Sparkles className="h-4 w-4" />
                {t.billingPage.upgradeCta}
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr,1fr]">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="flex flex-col gap-1.5">
              <Badge variant="success" className="self-start">
                <CheckCircle2 className="h-3 w-3" />
                {t.customerDetail.statusActive}
              </Badge>
              <CardTitle className="text-base">Growth</CardTitle>
              <CardDescription>
                {formatCurrency(99, { locale })} {t.billingPage.compareDesc}
              </CardDescription>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <p className="text-[10px] uppercase tracking-[0.16em]">
                {t.customerDetail.contractEnds}
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {renewsLabel}
              </p>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {usage.map((u) => {
                const pct = Math.min(100, (u.used / u.cap) * 100);
                return (
                  <div
                    key={u.label}
                    className="rounded-lg border border-border/60 bg-card/60 p-3"
                  >
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                      {u.label}
                    </p>
                    <p className="mt-1 text-base font-semibold tabular-nums">
                      {formatNumber(u.used, false, locale)}
                      <span className="ml-1 text-xs font-medium text-muted-foreground">
                        / {formatNumber(u.cap, false, locale)}
                      </span>
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
              <Stat
                icon={CalendarRange}
                label={t.billingExtras.onPlanFor}
                value={format(t.billingExtras.monthsValue, { n: monthsOnGrowth })}
              />
              <Stat
                icon={Receipt}
                label={t.billingExtras.lifetimeSpend}
                value={formatCurrency(lifetimeSpend, { locale })}
              />
              <Stat
                icon={Sparkles}
                label={t.billingExtras.aiRequests}
                value="312 / 5,000"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap justify-between gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/pricing">{t.billingPage.downgradeCta}</Link>
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <BillingYearlyButton className="group gap-1.5 border-success/40 bg-success/5 text-foreground hover:border-success/60 hover:bg-success/10">
                <span className="text-foreground">
                  {t.pricingPage.yearly}
                </span>
                <span className="inline-flex items-center rounded-full bg-success/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-success">
                  {t.pricingPage.save}
                </span>
              </BillingYearlyButton>
              <Button size="sm" variant="ai" asChild>
                <Link href="/pricing">
                  {t.billingPage.upgradeCta}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.billingPage.paymentMethod}</CardTitle>
            <CardDescription>
              {format(t.billingPage.paymentExpires, { date: renewsLabel })}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-gradient-to-br from-primary/10 via-card/60 to-card/40 p-4">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-background/70 text-foreground">
                <CreditCard className="h-4 w-4" />
              </span>
              <div className="flex flex-col leading-tight">
                <p className="text-sm font-medium">
                  Visa · ending in <span className="tabular-nums">4242</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Expires 09 / 2028 · Mira Okafor
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <p className="text-muted-foreground">
                {t.billingExtras.cardSafety}
              </p>
              <BillingUpdatePaymentButton />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t.billingPage.compareTitle}</CardTitle>
          <CardDescription>
            {t.billingPage.compareDesc}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {planOptions.map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.name}
                className={
                  plan.current
                    ? "relative flex flex-col gap-3 rounded-xl border-2 border-primary/70 bg-primary/5 p-4"
                    : "relative flex flex-col gap-3 rounded-xl border border-border/60 bg-card/60 p-4"
                }
              >
                {plan.current ? (
                  <span className="absolute -top-2 left-3 rounded-full bg-primary px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-primary-foreground">
                    {t.billingExtras.current}
                  </span>
                ) : null}
                <div className="flex items-center justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-md bg-background/70 text-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                  {plan.recommended ? (
                    <Badge variant="muted" className="text-[10px]">
                      {t.billingExtras.suggestedNext}
                    </Badge>
                  ) : null}
                </div>
                <div>
                  <p className="text-sm font-semibold">{plan.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {plan.blurb}
                  </p>
                </div>
                <p className="text-2xl font-semibold tabular-nums">
                  ${plan.price}
                  <span className="text-xs font-medium text-muted-foreground">
                    {t.billingExtras.perMo}
                  </span>
                </p>
                {plan.current ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled
                    className="mt-auto"
                  >
                    {t.billingExtras.active}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-auto"
                    asChild
                  >
                    <Link href="/pricing">
                      {plan.price > 99
                        ? t.billingExtras.upgrade
                        : t.billingExtras.switch}
                    </Link>
                  </Button>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base">{t.billingPage.invoicesTitle}</CardTitle>
            <CardDescription>
              {t.billingPage.invoicesDesc}
            </CardDescription>
          </div>
          <BillingExportButton invoices={INVOICES} />
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="px-2 py-2 font-medium">{t.billingPage.invoicesTitle}</th>
                <th className="px-2 py-2 font-medium">{t.billingPage.invoiceDate}</th>
                <th className="px-2 py-2 font-medium">{t.activityPage.columnTime}</th>
                <th className="px-2 py-2 text-right font-medium">{t.billingPage.invoiceAmount}</th>
                <th className="px-2 py-2 text-right font-medium">{t.billingPage.invoiceStatus}</th>
                <th className="px-2 py-2 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="border-b border-border/40 last:border-b-0"
                >
                  <td className="px-2 py-2 font-mono text-xs">
                    {invoice.number}
                  </td>
                  <td className="px-2 py-2 text-xs tabular-nums text-muted-foreground">
                    {invoice.date}
                  </td>
                  <td className="px-2 py-2 text-xs text-muted-foreground">
                    {invoice.period}
                  </td>
                  <td className="px-2 py-2 text-right text-xs font-semibold tabular-nums">
                    {formatCurrency(invoice.amount, { locale })}
                  </td>
                  <td className="px-2 py-2 text-right">
                    <Badge
                      variant={
                        STATUS_TONE[invoice.status] as
                          | "success"
                          | "muted"
                          | "destructive"
                      }
                    >
                      {invoice.status === "paid"
                        ? t.billingPage.invoicePaid
                        : invoice.status === "failed"
                        ? t.billingPage.invoiceFailed
                        : t.billingPage.invoiceOpen}
                    </Badge>
                  </td>
                  <td className="px-2 py-2 text-right">
                    <BillingReceiptButton
                      invoice={invoice}
                      amountFormatted={formatCurrency(invoice.amount, { locale })}
                      statusLabel={
                        invoice.status === "paid"
                          ? t.billingPage.invoicePaid
                          : invoice.status === "failed"
                          ? t.billingPage.invoiceFailed
                          : t.billingPage.invoiceOpen
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/60 bg-card/60 px-3 py-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-muted text-foreground/80">
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex flex-col leading-tight">
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <p className="text-xs font-semibold tabular-nums">{value}</p>
      </div>
    </div>
  );
}
