import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Bot,
  CheckCircle2,
  CommandIcon,
  Github,
  Globe,
  Keyboard,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

import { LumenWordmark } from "@/components/lumen-mark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { MarketingSpotlight } from "@/components/marketing-spotlight";
import { HeroKpis } from "@/components/hero-kpis";
import { getDashboardData } from "@/lib/data";
import { HoverSpotlight } from "@/components/ui/hover-spotlight";
import { Magnetic } from "@/components/magnetic";
import { ScrollReveal } from "@/components/scroll-reveal";
import { LandingFaq } from "@/components/landing-faq";
import { LandingTestimonials } from "@/components/landing-testimonials";
import { ReadingProgress } from "@/components/reading-progress";
import { CursorTrail } from "@/components/cursor-trail";
import { BackToTop } from "@/components/back-to-top";
import { PulseRing } from "@/components/pulse-ring";
import { getServerDictionary } from "@/lib/i18n/dictionary";

const FEATURE_ICONS = [
  BarChart3,
  Users,
  Zap,
  Bot,
  CommandIcon,
  Keyboard,
  Bell,
  Globe,
  ShieldCheck,
] as const;

const STACK_ITEMS = [
  "Next.js 14 · App Router",
  "TypeScript · strict",
  "Tailwind CSS · HSL tokens",
  "Recharts · custom tooltips",
  "Radix UI · shadcn/ui",
  "next-themes · View Transitions",
  "NextAuth · credentials",
  "Groq · llama-3.3-70b",
];

export default function MarketingPage() {
  const { t } = getServerDictionary();
  const m = t.marketing;
  const data = getDashboardData();
  const totalCustomers = data.plans.reduce(
    (acc, p) => acc + p.customers,
    0,
  );
  const heroKpis = [
    {
      label: m.kpiMrrTracked,
      target: Math.round(data.kpis.mrr.value / 1000) * 1000,
      drift: 1800,
      prefix: "$",
      compact: true,
    },
    {
      label: m.kpiActiveCustomers,
      target: totalCustomers,
      drift: 4,
    },
    {
      label: m.kpiNrr,
      target: Math.round(data.kpis.nrr.value * 10) / 10,
      drift: 0.4,
      suffix: "%",
      decimals: 1,
    },
    {
      label: m.kpiDailyEvents,
      target: 12_400,
      drift: 90,
      compact: true,
    },
  ];
  return (
    <main
      id="main"
      className="relative min-h-screen overflow-hidden bg-background text-foreground"
    >
      <ReadingProgress />
      <CursorTrail />
      <BackToTop />
      <div className="pointer-events-none absolute inset-0 -z-10 grid-bg opacity-30 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="aurora-blob animate-aurora-drift-a -left-32 top-0 h-[480px] w-[480px] rounded-full bg-brand-500/40 motion-reduce:animate-none" />
      <div className="aurora-blob animate-aurora-drift-b right-0 top-32 h-[520px] w-[520px] rounded-full bg-fuchsia-400/30 motion-reduce:animate-none" />

      <header className="container-app sticky top-0 z-30 flex h-16 items-center justify-between bg-background/70 backdrop-blur-md">
        <LumenWordmark size={28} />
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#what" className="transition-colors hover:text-foreground">
            {m.navInside}
          </a>
          <a href="#stack" className="transition-colors hover:text-foreground">
            {m.navStack}
          </a>
          <a href="#faq" className="transition-colors hover:text-foreground">
            {m.navFaq}
          </a>
          <a
            href="#testimonials"
            className="transition-colors hover:text-foreground"
          >
            {m.navVoices}
          </a>
          <a href="#story" className="transition-colors hover:text-foreground">
            {m.navStory}
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="https://landing-page-for-an-agency-production.up.railway.app/"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {m.navNova}
          </Link>
          <LocaleSwitcher />
          <ThemeToggle />
          <Button asChild size="sm">
            <Link href="/login">
              {m.navSignIn}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="container-app relative flex flex-col items-center pt-20 pb-24 text-center sm:pt-28">
        <MarketingSpotlight />
        <Badge
          variant="outline"
          className="rounded-full border-border/60 animate-fade-in-up"
        >
          <Sparkles className="h-3 w-3" />
          {m.heroBadge}
        </Badge>

        <h1
          className="mt-6 max-w-3xl animate-fade-in-up text-balance font-display text-4xl font-semibold tracking-tight sm:text-6xl"
          style={{ animationDelay: "60ms" }}
        >
          {m.heroTitleLeading}{" "}
          <span className="gradient-text-brand">{m.heroTitleHighlight}</span>{" "}
          {m.heroTitleTrailing}
        </h1>
        <p
          className="mt-5 max-w-2xl animate-fade-in-up text-balance text-base text-muted-foreground sm:text-lg"
          style={{ animationDelay: "120ms" }}
        >
          {m.heroSubtitleLeading}{" "}
          <a
            href="https://landing-page-for-an-agency-production.up.railway.app/"
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline-offset-4 hover:underline"
          >
            {m.navNova}
          </a>{" "}
          {m.heroSubtitleTrailing}
        </p>

        <div
          className="mt-8 flex animate-fade-in-up flex-col items-center gap-3 sm:flex-row"
          style={{ animationDelay: "180ms" }}
        >
          <PulseRing>
            <Magnetic strength={16} radius={80}>
              <Button asChild size="lg">
                <Link href="/login">
                  {m.ctaOpenDemo}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </Magnetic>
          </PulseRing>
          <Magnetic strength={12} radius={70}>
            <Button asChild variant="outline" size="lg">
              <Link
                href="https://github.com/timur123-star/Lumen-Analytics"
                target="_blank"
                rel="noreferrer"
              >
                <Github className="h-4 w-4" />
                {m.ctaViewSource}
              </Link>
            </Button>
          </Magnetic>
        </div>

        <p
          className="mt-4 animate-fade-in-up text-xs text-muted-foreground"
          style={{ animationDelay: "220ms" }}
        >
          {m.demoCredsHint}
        </p>

        <HeroKpis kpis={heroKpis} liveLabel={m.liveStreamingDemo} />
      </section>

      <section
        id="what"
        className="container-app pb-24 pt-4 sm:pb-32"
      >
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {m.insideEyebrow}
          </p>
          <h2 className="mt-2 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {m.insideTitle}
          </h2>
          <p className="mt-3 text-balance text-sm text-muted-foreground sm:text-base">
            {m.insideDesc}
          </p>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {m.features.map((feature, i) => {
            const Icon = FEATURE_ICONS[i] ?? BarChart3;
            return (
              <ScrollReveal
                key={feature.title}
                delay={(i % 3) * 80}
                className="hover-lift card-glow group relative overflow-hidden rounded-2xl border border-border/70 bg-card/70 p-5 backdrop-blur-sm"
              >
                <HoverSpotlight size={240} intensity={0.14} />
                <div className="absolute inset-x-0 -top-px z-[1] h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="relative z-[1] flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="relative z-[1] mt-4 text-sm font-semibold tracking-tight">
                  {feature.title}
                </h3>
                <p className="relative z-[1] mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {feature.body}
                </p>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      <section id="stack" className="container-app pb-24 sm:pb-32">
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {m.stackEyebrow}
          </p>
          <h2 className="mt-2 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {m.stackTitle}
          </h2>
          <p className="mt-3 text-balance text-sm text-muted-foreground sm:text-base">
            {m.stackDescLeading}{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
              prefers-reduced-motion
            </code>
            {m.stackDescTrailing}
          </p>
        </ScrollReveal>
        <ScrollReveal
          delay={120}
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          {STACK_ITEMS.map((item) => (
            <span
              key={item}
              className="inline-flex items-center rounded-full border border-border/70 bg-card/70 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm"
            >
              {item}
            </span>
          ))}
        </ScrollReveal>
      </section>

      <section id="faq" className="container-app pb-24 sm:pb-32">
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {m.faqEyebrow}
          </p>
          <h2 className="mt-2 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {m.faqTitle}
          </h2>
          <p className="mt-3 text-balance text-sm text-muted-foreground sm:text-base">
            {m.faqDesc}
          </p>
        </ScrollReveal>
        <ScrollReveal delay={120} className="mt-10">
          <LandingFaq />
        </ScrollReveal>
      </section>

      <section
        id="testimonials"
        className="container-app pb-24 sm:pb-32"
      >
        <ScrollReveal className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {m.voicesEyebrow}
          </p>
          <h2 className="mt-2 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {m.voicesTitle}
          </h2>
          <p className="mt-3 text-balance text-sm text-muted-foreground sm:text-base">
            {m.voicesDesc}
          </p>
        </ScrollReveal>
        <ScrollReveal delay={120}>
          <LandingTestimonials />
        </ScrollReveal>
      </section>

      <section id="story" className="container-app pb-24 sm:pb-32">
        <ScrollReveal
          variant="scale"
          className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-border/70 bg-card/70 p-8 backdrop-blur-md sm:p-12"
        >
          <div className="aurora-blob animate-aurora-drift-a -right-10 -top-10 h-72 w-72 rounded-full bg-primary/30 motion-reduce:animate-none" />
          <div className="aurora-blob animate-aurora-drift-b -bottom-12 -left-12 h-80 w-80 rounded-full bg-fuchsia-400/25 motion-reduce:animate-none" />
          <div className="relative">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              {m.storyEyebrow}
            </p>
            <h2 className="mt-2 text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {m.storyTitle}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {m.storyBodyLeading}{" "}
              <Link
                href="https://landing-page-for-an-agency-production.up.railway.app/"
                target="_blank"
                rel="noreferrer"
                className="text-foreground underline-offset-4 hover:underline"
              >
                {m.navNova}
              </Link>{" "}
              {m.storyBodyMiddle}
              <em> {m.storyBodyEm}</em>
              {m.storyBodyTrailing}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="sm" variant="outline">
                <Link
                  href="https://landing-page-for-an-agency-production.up.railway.app/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {m.storyVisitLanding}
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link
                  href="https://github.com/timur123-star/Landing-page-for-an-agency"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github className="h-3.5 w-3.5" />
                  {m.storyLandingSource}
                </Link>
              </Button>
              <Magnetic strength={10} radius={60}>
                <Button asChild size="sm">
                  <Link href="/login">
                    {m.storyOpenLumen}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </Magnetic>
            </div>
            <ul className="mt-8 grid grid-cols-1 gap-3 text-xs text-muted-foreground sm:grid-cols-2">
              {m.storyBullets.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>
      </section>

      <footer className="container-app flex flex-col gap-2 pb-10 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>{m.footerCopy}</p>
        <p className="flex items-center gap-3">
          <Link
            href="https://github.com/timur123-star/Lumen-Analytics"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <Github className="h-3 w-3" />
            {m.footerSource}
          </Link>
          <span aria-hidden>·</span>
          <Link
            href="https://landing-page-for-an-agency-production.up.railway.app/"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            {m.footerLanding}
          </Link>
        </p>
      </footer>
    </main>
  );
}
