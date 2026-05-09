import Link from "next/link";
import {
  ArrowRight,
  CornerDownRight,
  Home,
  LineChart,
  Sparkles,
  Telescope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/magnetic";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export default function NotFound() {
  const { t } = getServerDictionary();
  const QUICK_LINKS: {
    href: string;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      href: "/dashboard",
      label: t.sidebar.overview,
      description: t.dashboard.title,
      icon: LineChart,
    },
    {
      href: "/insights",
      label: t.sidebar.aiInsights,
      description: t.insightsPage.title,
      icon: Sparkles,
    },
    {
      href: "/help",
      label: t.sidebar.help,
      description: t.helpPage.description,
      icon: CornerDownRight,
    },
  ];
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_30%_-10%,hsl(var(--primary)/0.18),transparent_55%),radial-gradient(circle_at_75%_110%,hsl(var(--primary)/0.14),transparent_60%)]"
        aria-hidden
      />
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-10 px-6 py-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground backdrop-blur">
          <Telescope className="h-3.5 w-3.5 text-primary" />
          404 · {t.errors.notFoundTitle}
        </span>
        <div className="flex flex-col gap-3">
          <p className="font-mono text-[88px] leading-none text-primary/80 sm:text-[128px]">
            404
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.errors.notFoundTitle}
          </h1>
          <p className="mx-auto max-w-xl text-sm text-muted-foreground sm:text-base">
            {t.errors.notFoundDesc}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Magnetic strength={12} radius={70}>
            <Button asChild>
              <Link href="/dashboard">
                <Home className="h-4 w-4" />
                {t.errors.notFoundCta}
              </Link>
            </Button>
          </Magnetic>
          <Button asChild variant="outline">
            <Link href="/help">
              <CornerDownRight className="h-4 w-4" />
              {t.sidebar.help}
            </Link>
          </Button>
        </div>
        <ul className="grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-3">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group flex h-full flex-col gap-2 rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{link.label}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {link.description}
                    </p>
                  </div>
                  <span className="mt-auto inline-flex items-center gap-1 text-[11px] font-medium text-foreground/80 transition-colors group-hover:text-foreground">
                    {t.common.viewAll}
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
