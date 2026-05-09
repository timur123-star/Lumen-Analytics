import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LumenWordmark } from "@/components/lumen-mark";
import { LoginForm } from "./login-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { DEMO_CREDENTIALS } from "@/lib/auth";
import { getDashboardData } from "@/lib/data";
import { getServerDictionary } from "@/lib/i18n/dictionary";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { MarketingSpotlight } from "@/components/marketing-spotlight";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.loginTitle,
    description: t.pageMeta.loginDescription,
  };
}

export default function LoginPage() {
  const { t, locale } = getServerDictionary();
  const data = getDashboardData();
  const totalCustomers = data.plans.reduce(
    (acc, plan) => acc + plan.customers,
    0,
  );
  return (
    <main
      id="main"
      className="relative grid min-h-screen lg:grid-cols-[1.05fr_1fr]"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 grid-bg opacity-30 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)] lg:hidden" />
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-border/70 bg-gradient-to-br from-background via-background to-primary/5 p-10 lg:flex">
        <div aria-hidden className="mesh-orbit motion-reduce:animate-none" />
        <MarketingSpotlight />
        <div className="aurora-blob animate-aurora-drift-a -left-20 top-10 h-[420px] w-[420px] rounded-full bg-brand-500/35 motion-reduce:animate-none" />
        <div className="aurora-blob animate-aurora-drift-b -bottom-20 -right-20 h-[460px] w-[460px] rounded-full bg-fuchsia-400/25 motion-reduce:animate-none" />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <LumenWordmark size={32} />
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {t.login.eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight">
            {t.login.headlineSplit}
          </h1>
          <p className="mt-4 text-sm text-muted-foreground">{t.login.body}</p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              {
                label: t.login.statMrr,
                value: formatCurrency(data.kpis.mrr.value, { compact: true, locale }),
              },
              {
                label: t.login.statActive,
                value: formatNumber(totalCustomers, false, locale),
              },
              {
                label: t.login.statChurn,
                value: `${data.kpis.churnRate.value.toFixed(1)}%`,
              },
              {
                label: t.login.statNrr,
                value: `${data.kpis.nrr.value.toFixed(0)}%`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-border/70 bg-card/70 p-3 backdrop-blur-sm"
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {item.label}
                </p>
                <p className="text-lg font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-muted-foreground">
          <p>
            {t.login.companion}{" "}
            <Link
              href="https://github.com/timur123-star/Landing-page-for-an-agency"
              className="underline-offset-2 hover:text-foreground hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              NOVA Agency
            </Link>
            {t.login.companionSuffix}
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center justify-between gap-2 lg:hidden">
            <LumenWordmark size={28} />
            <div className="flex items-center gap-2">
              <LocaleSwitcher />
              <ThemeToggle />
            </div>
          </div>

          <h2 className="font-display text-2xl font-semibold tracking-tight">
            {t.login.welcome}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t.login.subtitle}
          </p>

          <div className="mt-8">
            <Suspense
              fallback={
                <div className="h-[260px] animate-pulse rounded-lg border border-border/60 bg-muted/30" />
              }
            >
              <LoginForm
                demoEmail={DEMO_CREDENTIALS.email}
                demoPassword={DEMO_CREDENTIALS.password}
              />
            </Suspense>
          </div>

          <div className="mt-6 rounded-lg border border-dashed border-border/70 bg-muted/30 p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">{t.login.demoTitle}</p>
            <p>
              <span className="font-mono text-[11px]">
                {DEMO_CREDENTIALS.email}
              </span>{" "}
              ·{" "}
              <span className="font-mono text-[11px]">
                {DEMO_CREDENTIALS.password}
              </span>
            </p>
          </div>

          <p className="mt-6 text-xs text-muted-foreground">
            {t.login.noWorkspace}{" "}
            <Link
              href="/"
              className="font-medium text-foreground underline-offset-2 hover:underline"
            >
              {t.login.backToMarketing}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
