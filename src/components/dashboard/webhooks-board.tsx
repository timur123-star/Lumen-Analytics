"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCw,
  Trash2,
  Webhook,
  XCircle,
} from "lucide-react";

import { useT, useLocale } from "@/components/locale-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type WebhookStatus = "active" | "paused" | "failing";
export type WebhookEndpoint = {
  id: string;
  url: string;
  events: string[];
  successPct: number;
  lastDeliveryMinutesAgo: number | null;
  status: WebhookStatus;
};

export type WebhookDelivery = {
  id: string;
  endpointId: string;
  endpointUrl: string;
  event: string;
  status: number;
  latencyMs: number;
  minutesAgo: number;
};

const ALL_EVENTS = [
  "customer.created",
  "subscription.started",
  "subscription.upgraded",
  "subscription.cancelled",
  "invoice.paid",
  "invoice.failed",
  "alert.triggered",
];

function relativeTime(
  minutes: number | null,
  t: ReturnType<typeof useT>["webhooksPage"],
  formatStr: ReturnType<typeof useLocale>["format"],
) {
  if (minutes === null || minutes < 0) return "—";
  if (minutes < 2) return t.just;
  if (minutes < 60) return formatStr(t.minutesAgo, { n: minutes });
  if (minutes < 60 * 24)
    return formatStr(t.hoursAgo, { n: Math.round(minutes / 60) });
  return formatStr(t.daysAgo, { n: Math.round(minutes / (60 * 24)) });
}

export function WebhooksBoard({
  initialEndpoints,
  initialDeliveries,
}: {
  initialEndpoints: WebhookEndpoint[];
  initialDeliveries: WebhookDelivery[];
}) {
  const t = useT();
  const { format } = useLocale();
  const [endpoints, setEndpoints] =
    React.useState<WebhookEndpoint[]>(initialEndpoints);
  const [deliveries, setDeliveries] =
    React.useState<WebhookDelivery[]>(initialDeliveries);
  const [addOpen, setAddOpen] = React.useState(false);
  const [pendingUrl, setPendingUrl] = React.useState("");
  const [pendingEvents, setPendingEvents] = React.useState<string[]>([
    "subscription.started",
    "invoice.paid",
  ]);

  function toggleEvent(name: string) {
    setPendingEvents((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name],
    );
  }

  function submitAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pendingUrl.trim()) return;
    if (pendingEvents.length === 0) return;
    const newEndpoint: WebhookEndpoint = {
      id: `ep_${Date.now()}`,
      url: pendingUrl.trim(),
      events: pendingEvents,
      successPct: 100,
      lastDeliveryMinutesAgo: null,
      status: "active",
    };
    setEndpoints((prev) => [newEndpoint, ...prev]);
    toast.success(t.webhooksPage.endpointAdded, {
      description: format(t.webhooksPage.endpointAddedDesc, {
        url: newEndpoint.url,
      }),
    });
    setAddOpen(false);
    setPendingUrl("");
    setPendingEvents(["subscription.started", "invoice.paid"]);
  }

  function pauseEndpoint(id: string) {
    setEndpoints((prev) =>
      prev.map((ep) =>
        ep.id === id
          ? { ...ep, status: ep.status === "paused" ? "active" : "paused" }
          : ep,
      ),
    );
  }

  function rotateSecret(ep: WebhookEndpoint) {
    toast(t.webhooksPage.rotated, {
      description: format(t.webhooksPage.rotatedDesc, { url: ep.url }),
    });
  }

  function removeEndpoint(ep: WebhookEndpoint) {
    setEndpoints((prev) => prev.filter((p) => p.id !== ep.id));
    toast(t.webhooksPage.endpointRemoved, {
      description: format(t.webhooksPage.endpointRemovedDesc, { url: ep.url }),
    });
  }

  function retryDelivery(d: WebhookDelivery) {
    const retried: WebhookDelivery = {
      ...d,
      id: `${d.id}_r${Date.now()}`,
      minutesAgo: 0,
      status: 200,
      latencyMs: 110 + Math.floor(Math.random() * 80),
    };
    setDeliveries((prev) => [retried, ...prev].slice(0, 30));
    toast(t.webhooksPage.retried, {
      description: format(t.webhooksPage.retriedDesc, {
        event: d.event,
        url: d.endpointUrl,
      }),
    });
  }

  function statusLabel(s: WebhookStatus) {
    return s === "active"
      ? t.webhooksPage.statusActive
      : s === "paused"
        ? t.webhooksPage.statusPaused
        : t.webhooksPage.statusFailing;
  }

  function statusVariant(
    s: WebhookStatus,
  ): "success" | "muted" | "destructive" {
    return s === "active"
      ? "success"
      : s === "paused"
        ? "muted"
        : "destructive";
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base">
              {t.webhooksPage.endpointsTitle}
            </CardTitle>
            <CardDescription>{t.webhooksPage.endpointsDesc}</CardDescription>
          </div>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            {t.webhooksPage.addEndpoint}
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="px-2 py-2 font-medium">
                  {t.webhooksPage.columnEndpoint}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.webhooksPage.columnEvents}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.webhooksPage.columnLastDelivery}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.webhooksPage.columnSuccess}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.webhooksPage.columnStatus}
                </th>
                <th className="px-2 py-2 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {endpoints.map((ep) => (
                <tr
                  key={ep.id}
                  className="border-b border-border/40 align-top last:border-b-0"
                >
                  <td className="px-2 py-3">
                    <div className="flex items-start gap-2">
                      <Webhook className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
                      <span className="break-all font-mono text-[12px]">
                        {ep.url}
                      </span>
                    </div>
                  </td>
                  <td className="px-2 py-3">
                    {ep.events.length > 2 ? (
                      <span className="text-xs text-muted-foreground">
                        {ep.events.length} events
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {ep.events.map((e) => (
                          <span
                            key={e}
                            className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                          >
                            {e}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-3 text-xs text-muted-foreground">
                    {relativeTime(
                      ep.lastDeliveryMinutesAgo,
                      t.webhooksPage,
                      format,
                    )}
                  </td>
                  <td className="px-2 py-3">
                    <span className="text-xs font-semibold tabular-nums">
                      {format(t.webhooksPage.successRate, { n: ep.successPct })}
                    </span>
                  </td>
                  <td className="px-2 py-3">
                    <Badge
                      variant={statusVariant(ep.status)}
                      className="text-[10px]"
                    >
                      {statusLabel(ep.status)}
                    </Badge>
                  </td>
                  <td className="px-2 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1 text-[11px]"
                        onClick={() => pauseEndpoint(ep.id)}
                      >
                        {ep.status === "paused" ? (
                          <>
                            <Play className="h-3 w-3" />
                            {t.webhooksPage.resume}
                          </>
                        ) : (
                          <>
                            <Pause className="h-3 w-3" />
                            {t.webhooksPage.pause}
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1 text-[11px]"
                        onClick={() => rotateSecret(ep)}
                      >
                        <RotateCw className="h-3 w-3" />
                        {t.webhooksPage.rotate}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1 text-[11px] text-muted-foreground hover:text-destructive"
                        onClick={() => removeEndpoint(ep)}
                        aria-label={t.webhooksPage.removeEndpoint}
                        title={t.webhooksPage.removeEndpoint}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t.webhooksPage.deliveriesTitle}
          </CardTitle>
          <CardDescription>
            {t.webhooksPage.deliveriesDesc}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="px-2 py-2 font-medium">
                  {t.webhooksPage.deliveryColTime}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.webhooksPage.deliveryColEndpoint}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.webhooksPage.deliveryColEvent}
                </th>
                <th className="px-2 py-2 text-right font-medium">
                  {t.webhooksPage.deliveryColStatus}
                </th>
                <th className="px-2 py-2 text-right font-medium">
                  {t.webhooksPage.deliveryColLatency}
                </th>
                <th className="px-2 py-2 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {deliveries.map((d) => {
                const ok = d.status >= 200 && d.status < 300;
                return (
                  <tr
                    key={d.id}
                    className="border-b border-border/40 last:border-b-0"
                  >
                    <td className="px-2 py-2.5 text-xs text-muted-foreground">
                      {relativeTime(d.minutesAgo, t.webhooksPage, format)}
                    </td>
                    <td className="px-2 py-2.5 font-mono text-[11px] text-muted-foreground">
                      {d.endpointUrl.replace(/^https?:\/\//, "")}
                    </td>
                    <td className="px-2 py-2.5 font-mono text-[11px]">
                      {d.event}
                    </td>
                    <td className="px-2 py-2.5 text-right">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                          ok
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
                        )}
                      >
                        {ok ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <XCircle className="h-3 w-3" />
                        )}
                        {d.status}
                      </span>
                    </td>
                    <td className="px-2 py-2.5 text-right text-xs tabular-nums text-muted-foreground">
                      {d.latencyMs}ms
                    </td>
                    <td className="px-2 py-2.5 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1 text-[11px]"
                        onClick={() => retryDelivery(d)}
                      >
                        <RefreshCw className="h-3 w-3" />
                        {t.webhooksPage.retry}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.webhooksPage.addEndpoint}</DialogTitle>
            <DialogDescription>
              {t.webhooksPage.addEndpointDesc}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitAdd} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="webhook-url">
                {t.webhooksPage.addEndpointUrlLabel}
              </Label>
              <Input
                id="webhook-url"
                type="url"
                required
                value={pendingUrl}
                onChange={(e) => setPendingUrl(e.target.value)}
                placeholder="https://api.yourservice.com/lumen-webhook"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.webhooksPage.addEndpointEventsLabel}</Label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_EVENTS.map((ev) => {
                  const checked = pendingEvents.includes(ev);
                  return (
                    <button
                      key={ev}
                      type="button"
                      onClick={() => toggleEvent(ev)}
                      className={cn(
                        "rounded-full border px-2 py-1 font-mono text-[10px] transition-colors",
                        checked
                          ? "border-primary/40 bg-primary/15 text-primary"
                          : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground",
                      )}
                    >
                      {ev}
                    </button>
                  );
                })}
              </div>
              {pendingEvents.length === 0 ? (
                <p className="text-[11px] text-destructive">
                  {t.webhooksPage.eventsRequired}
                </p>
              ) : null}
            </div>
            <DialogFooter>
              <Button
                type="submit"
                disabled={
                  !pendingUrl.trim() || pendingEvents.length === 0
                }
              >
                <Plus className="h-4 w-4" />
                {t.webhooksPage.addEndpointSubmit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
