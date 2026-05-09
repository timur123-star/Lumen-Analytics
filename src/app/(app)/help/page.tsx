import type { Metadata } from "next";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Github,
  KeyRound,
  Mail,
  MessageCircle,
  Sparkles,
  Twitter,
} from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.helpTitle,
    description: t.pageMeta.helpDescription,
  };
}

const RESOURCE_META = [
  {
    href: "https://github.com/timur123-star/Lumen-Analytics",
    icon: Github,
  },
  {
    href: "https://github.com/timur123-star/Landing-page-for-an-agency",
    icon: Sparkles,
  },
  {
    href: "https://nextjs.org/docs/app",
    icon: BookOpen,
  },
  {
    href: "https://next-auth.js.org/configuration/options",
    icon: KeyRound,
  },
] as const;

export default function HelpPage() {
  const { t } = getServerDictionary();
  const faqs = t.helpFaqContent.items;
  const statusRows = [
    { name: t.helpStatus.webApp },
    { name: t.helpStatus.auth },
    { name: t.helpStatus.mockApi },
    { name: t.helpStatus.realtime },
  ];
  const resources = t.helpResources.items.map((item, idx) => ({
    ...item,
    href: RESOURCE_META[idx]?.href ?? "#",
    icon: RESOURCE_META[idx]?.icon ?? Github,
  }));
  return (
    <div className="flex flex-col gap-8">
      <Breadcrumbs items={[{ label: t.sidebar.help }]} />
      <PageHeader
        eyebrow={t.helpPage.eyebrow}
        title={t.helpPage.title}
        description={t.helpPage.description}
        actions={
          <Button asChild size="sm">
            <a
              href="mailto:hi@lumenanalytics.app"
              className="inline-flex items-center gap-1.5"
            >
              <Mail className="h-4 w-4" /> {t.helpPage.contactCta}
            </a>
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>{t.helpPage.faqTitle}</CardTitle>
            <CardDescription>
              {t.helpPage.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {faqs.map((row, idx) => (
              <div key={row.q}>
                <div className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-medium">{row.q}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {row.a}
                  </p>
                </div>
                {idx < faqs.length - 1 ? <Separator /> : null}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>{t.helpPage.uptimeTitle}</CardTitle>
              <CardDescription>
                {t.helpPage.uptimeDesc}
              </CardDescription>
            </div>
            <Badge variant="success">{t.helpStatus.operationalLabel}</Badge>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y divide-border/60">
              {statusRows.map((row) => (
                <li
                  key={row.name}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <span className="text-sm">{row.name}</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t.helpStatus.operationalLabel}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-end gap-[3px] rounded-md bg-border/30 p-1">
              {Array.from({ length: 60 }).map((_, idx) => (
                <span
                  key={idx}
                  className={
                    idx === 23
                      ? "h-6 flex-1 rounded-sm bg-warning/80"
                      : "h-6 flex-1 rounded-sm bg-success/80"
                  }
                  aria-hidden
                />
              ))}
            </div>
            <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {t.helpPage.uptimeTitle}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {resources.map((res) => {
          const Icon = res.icon;
          return (
            <a
              key={res.href}
              href={res.href}
              target="_blank"
              rel="noreferrer"
              className="group flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <div className="flex-1 leading-tight">
                <p className="text-sm font-medium">{res.title}</p>
                <p className="text-xs text-muted-foreground">
                  {res.description}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-foreground" />
            </a>
          );
        })}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{t.helpPage.contactTitle}</CardTitle>
          <CardDescription>
            {t.helpPage.contactDesc}{" "}
            <a
              className="font-medium text-foreground underline-offset-4 hover:underline"
              href="https://github.com/timur123-star"
              target="_blank"
              rel="noreferrer"
            >
              @timur123-star
            </a>
            . {t.helpContact.bylineLeading}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href="mailto:hi@lumenanalytics.app">
              <Mail className="h-4 w-4" /> hi@lumenanalytics.app
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a
              href="https://github.com/timur123-star/Lumen-Analytics/issues/new"
              target="_blank"
              rel="noreferrer"
            >
              <Github className="h-4 w-4" /> {t.helpContact.channelOpenIssue}
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href="https://twitter.com/" target="_blank" rel="noreferrer">
              <Twitter className="h-4 w-4" /> {t.helpContact.channelDmTwitter}
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a
              href="https://github.com/timur123-star/Lumen-Analytics/discussions"
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle className="h-4 w-4" /> {t.helpContact.channelDiscussions}
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
