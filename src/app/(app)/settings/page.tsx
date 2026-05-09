import type { Metadata } from "next";
import { getServerSession } from "next-auth/next";
import {
  Bell,
  CreditCard,
  Database,
  Github,
  KeyRound,
  Slack,
  Sparkles,
  Webhook,
} from "lucide-react";

import { authOptions } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SettingsSaveBar } from "@/components/dashboard/settings-actions";
import { NotificationToggle } from "@/components/dashboard/notification-toggle";
import { ResetOnboarding } from "@/components/dashboard/reset-onboarding";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.settingsTitle,
    description: t.pageMeta.settingsDescription,
  };
}

const INTEGRATION_META = [
  { icon: CreditCard, status: "connected" as const },
  { icon: Database, status: "connected" as const },
  { icon: Slack, status: "connected" as const },
  { icon: Webhook, status: "available" as const },
  { icon: Github, status: "available" as const },
];

const NOTIF_ICONS = [Sparkles, Bell, KeyRound] as const;

export default async function SettingsPage() {
  const { t } = getServerDictionary();
  const session = await getServerSession(authOptions);
  const user = session?.user;
  const integrations = t.settingsIntegrations.items.map((item, idx) => ({
    ...item,
    icon: INTEGRATION_META[idx]?.icon ?? CreditCard,
    status: INTEGRATION_META[idx]?.status ?? ("available" as const),
  }));
  const notifications = t.settingsNotifs.items.map((item, idx) => ({
    ...item,
    icon: NOTIF_ICONS[idx] ?? Bell,
    defaultChecked: idx < 2,
  }));
  const ownerLine = t.settingsExtras.ownerLine.replace(
    "{email}",
    user?.email ?? "demo@lumenanalytics.io",
  );

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: t.sidebar.settings }]} />
      <PageHeader
        eyebrow={t.settingsPage.eyebrow}
        title={t.settingsPage.title}
        description={t.settingsPage.description}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr,1.4fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t.settingsPage.tabWorkspace}</CardTitle>
            <CardDescription>
              {t.settingsPage.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 text-base font-semibold text-white">
                {(user?.name ?? "Lumen Studio")
                  .split(" ")
                  .map((p) => p[0])
                  .filter(Boolean)
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </span>
              <div className="flex flex-col leading-tight">
                <p className="text-sm font-medium">{user?.workspace ?? "Lumen Studio"}</p>
                <p className="text-xs text-muted-foreground">
                  {ownerLine}
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="workspace">{t.settingsPage.workspaceName}</Label>
                <Input
                  id="workspace"
                  defaultValue={user?.workspace ?? "Lumen Studio"}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="display-name">{t.settingsPage.workspaceSlug}</Label>
                <Input id="display-name" defaultValue={user?.name ?? "Mira Okafor"} />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="email">{t.login.emailLabel}</Label>
                <Input
                  id="email"
                  defaultValue={user?.email ?? "demo@lumenanalytics.io"}
                  disabled
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="justify-end gap-2">
            <SettingsSaveBar />
          </CardFooter>
        </Card>

        <Card id="integrations">
          <CardHeader>
            <CardTitle>{t.settingsPage.tabIntegrations}</CardTitle>
            <CardDescription>
              {t.settingsPage.integrationsDesc}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y divide-border/60">
              {integrations.map((integration) => {
                const Icon = integration.icon;
                return (
                  <li
                    key={integration.name}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-foreground/80">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="flex flex-col leading-tight">
                        <p className="text-sm font-medium">
                          {integration.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {integration.description}
                        </p>
                      </div>
                    </div>
                    {integration.status === "connected" ? (
                      <Badge variant="success">{t.customerDetail.statusActive}</Badge>
                    ) : (
                      <Button size="sm" variant="outline">
                        {t.settingsIntegrations.connectCta}
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t.settingsPage.tabNotifications}</CardTitle>
          <CardDescription>
            {t.settingsPage.notificationsDesc}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {notifications.map((item, idx, arr) => {
            const Icon = item.icon;
            return (
              <div key={item.title}>
                <div className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-muted text-foreground/80">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <NotificationToggle
                    title={item.title}
                    description={item.description}
                    defaultChecked={item.defaultChecked}
                  />
                </div>
                {idx < arr.length - 1 ? <Separator /> : null}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <ResetOnboarding />
    </div>
  );
}
