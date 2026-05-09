import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Github,
  Sparkles,
  Building2,
  Zap,
  Rocket,
} from "lucide-react";

import { LumenWordmark } from "@/components/lumen-mark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { getServerDictionary } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import { HoverSpotlight } from "@/components/ui/hover-spotlight";
import { Magnetic } from "@/components/magnetic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.pricingTitle,
    description: t.pageMeta.pricingDescription,
  };
}

type Tier = {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  price: string;
  cadence: string;
  tagline: string;
  features: readonly string[];
  cta: string;
  ctaHref: string;
  highlight?: boolean;
  badge?: string;
};

export default function PricingPage() {
  const { t } = getServerDictionary();
  const tiers: Tier[] = [
    {
      name: t.pricingPage.starter,
      icon: Zap,
      price: t.pricingPage.starterPrice,
      cadence: t.pricingTiers.cadenceMonth,
      tagline: t.pricingTiers.starterTagline,
      features: t.pricingTiers.starterFeatures,
      cta: t.pricingTiers.starterCta,
      ctaHref: "/login",
    },
    {
      name: t.pricingPage.growth,
      icon: Rocket,
      price: t.pricingPage.growthPrice,
      cadence: t.pricingTiers.cadenceMonth,
      tagline: t.pricingTiers.growthTagline,
      features: t.pricingTiers.growthFeatures,
      cta: t.pricingTiers.growthCta,
      ctaHref: "/login",
      highlight: true,
      badge: t.pricingTiers.growthBadge,
    },
    {
      name: t.pricingPage.scale,
      icon: Building2,
      price: t.pricingPage.scalePrice,
      cadence: t.pricingTiers.cadenceMonth,
      tagline: t.pricingTiers.scaleTagline,
      features: t.pricingTiers.scaleFeatures,
      cta: t.pricingTiers.scaleCta,
      ctaHref: "mailto:hello@lumenanalytics.io",
    },
  ];
  const faqs = t.pricingFaqContent.items;
  return (
    <main
      id="main"
      className="relative min-h-screen overflow-hidden bg-background text-foreground"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 grid-bg opacity-30 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="aurora-blob animate-aurora-drift-a -left-32 top-0 h-[420px] w-[420px] rounded-full bg-brand-500/40 motion-reduce:animate-none" />
      <div className="aurora-blob animate-aurora-drift-b right-0 top-32 h-[460px] w-[460px] rounded-full bg-fuchsia-400/30 motion-reduce:animate-none" />

      <header className="container-app flex h-16 items-center justify-between">
        <Link href="/" className="inline-flex items-center">
          <LumenWordmark size={28} />
        </Link>
        <nav className="hidden items-center gap-5 text-xs text-muted-foreground sm:flex">
          <Link
            href="/pricing"
            className="font-medium text-foreground"
            aria-current="page"
          >
            {t.pricingPage.eyebrow}
          </Link>
          <Link
            href="https://github.com/timur123-star/Lumen-Analytics"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <Github className="h-3.5 w-3.5" />
            {t.marketing.footerSource}
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <ThemeToggle />
          <Button asChild size="sm">
            <Link href="/login">
              {t.pricingPage.backToLogin}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="container-app flex flex-col items-center pt-16 pb-10 text-center sm:pt-24">
        <Badge variant="outline" className="rounded-full border-border/60">
          <Sparkles className="h-3 w-3" />
          {t.pricingPage.eyebrow}
        </Badge>
        <h1 className="mt-6 max-w-3xl text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          {t.pricingPage.title}
        </h1>
        <p className="mt-4 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
          {t.pricingPage.description}
        </p>
      </section>

      <section className="container-app grid grid-cols-1 gap-5 lg:grid-cols-3">
        {tiers.map((tier, idx) => {
          const Icon = tier.icon;
          return (
            <div
              key={tier.name}
              style={{ animationDelay: `${idx * 80}ms` }}
              className={cn(
                "group relative flex flex-col gap-5 overflow-hidden rounded-2xl border bg-card/60 p-6 backdrop-blur-sm transition-all duration-300 animate-fade-in-up hover-lift",
                tier.highlight
                  ? "border-primary/60 shadow-lg shadow-primary/15 hover:shadow-primary/30"
                  : "border-border/70 hover:border-primary/40",
              )}
            >
              <HoverSpotlight size={260} intensity={tier.highlight ? 0.22 : 0.14} />
              {tier.badge ? (
                <span className="absolute -top-3 left-6 z-[1] inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow">
                  <Sparkles className="h-3 w-3" />
                  {tier.badge}
                </span>
              ) : null}
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/15 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {tier.name}
                </span>
              </div>
              <div>
                <p className="flex items-baseline gap-1">
                  <span className="text-3xl font-semibold tracking-tight">
                    {tier.price}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {tier.cadence}
                  </span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tier.tagline}
                </p>
              </div>
              <ul className="flex flex-col gap-2 text-sm">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        tier.highlight
                          ? "text-primary"
                          : "text-muted-foreground",
                      )}
                    />
                    <span className="leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant={tier.highlight ? "default" : "outline"}
                className="mt-auto"
              >
                <Link href={tier.ctaHref}>
                  {tier.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          );
        })}
      </section>

      <section className="container-app mt-12 rounded-2xl border border-border/60 bg-card/40 p-6 backdrop-blur-sm sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {t.pricingExtras.eyebrow}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
              {t.pricingExtras.title}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {t.pricingExtras.desc}
          </p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {t.pricingExtras.items.map((item) => (
            <div
              key={item}
              className="flex items-start gap-2 rounded-lg border border-border/50 bg-background/40 px-3 py-2.5"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="leading-relaxed">{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="container-app mt-12">
        <div className="mb-6 flex flex-col items-center text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {t.marketing.navFaq}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.pricingPage.faqTitle}
          </h2>
        </div>
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-xl border border-border/60 bg-card/40 px-4 py-3 backdrop-blur-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium">
                {faq.q}
                <span className="text-muted-foreground transition-transform group-open:rotate-180">
                  ⌄
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="container-app my-12 flex flex-col items-center gap-3 rounded-2xl border border-border/60 bg-gradient-to-br from-primary/12 via-card/60 to-card/40 p-8 text-center backdrop-blur-sm sm:flex-row sm:justify-between sm:text-left">
        <div>
          <h3 className="text-lg font-semibold tracking-tight sm:text-xl">
            {t.pricingPage.cta}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.pricingPage.description}
          </p>
        </div>
        <Magnetic strength={14} radius={70}>
          <Button asChild size="lg">
            <Link href="/login">
              {t.pricingPage.cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </Magnetic>
      </section>

      <footer className="container-app flex flex-col gap-2 pb-10 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>{t.marketing.footerCopy}</p>
        <p>Next.js · Tailwind · Recharts · NextAuth</p>
      </footer>
    </main>
  );
}
