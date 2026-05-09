"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Activity,
  Check,
  Copy,
  KeyRound,
  Plus,
  Trash2,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatNumber } from "@/lib/utils";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export type ApiKeyEnv = "prod" | "stage" | "dev";

export type ApiKey = {
  id: string;
  name: string;
  env: ApiKeyEnv;
  prefix: string;
  createdMinutesAgo: number;
  lastUsedMinutesAgo: number | null;
};

export type UsagePoint = {
  day: string;
  ok: number;
  errors: number;
};

function relativeTime(
  minutes: number | null,
  t: ReturnType<typeof useT>["developersPage"],
  formatStr: ReturnType<typeof useLocale>["format"],
) {
  if (minutes === null) return t.never;
  if (minutes < 2) return t.just;
  if (minutes < 60) return formatStr(t.minutesAgo, { n: minutes });
  if (minutes < 60 * 24)
    return formatStr(t.hoursAgo, { n: Math.round(minutes / 60) });
  return formatStr(t.daysAgo, { n: Math.round(minutes / (60 * 24)) });
}

function generateSecret(env: ApiKeyEnv) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let s = "";
  for (let i = 0; i < 36; i += 1) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return `lmn_${env}_${s}`;
}

export function ApiKeysBoard({
  initial,
  usage,
}: {
  initial: ApiKey[];
  usage: UsagePoint[];
}) {
  const t = useT();
  const { format, locale } = useLocale();
  const [keys, setKeys] = React.useState<ApiKey[]>(initial);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [pendingName, setPendingName] = React.useState("");
  const [pendingEnv, setPendingEnv] = React.useState<ApiKeyEnv>("prod");
  const [revealedSecret, setRevealedSecret] = React.useState<string | null>(
    null,
  );
  const [confirmRevoke, setConfirmRevoke] = React.useState<ApiKey | null>(null);
  const [copiedSample, setCopiedSample] = React.useState<string | null>(null);

  function envLabel(env: ApiKeyEnv) {
    return env === "prod"
      ? t.developersPage.envProd
      : env === "stage"
        ? t.developersPage.envStage
        : t.developersPage.envDev;
  }

  function envShort(env: ApiKeyEnv) {
    return env === "prod"
      ? t.developersPage.envProdShort
      : env === "stage"
        ? t.developersPage.envStageShort
        : t.developersPage.envDevShort;
  }

  function submitCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pendingName.trim()) return;
    const secret = generateSecret(pendingEnv);
    const prefix = secret.slice(0, 12);
    const newKey: ApiKey = {
      id: `key_${Date.now()}`,
      name: pendingName.trim(),
      env: pendingEnv,
      prefix,
      createdMinutesAgo: 0,
      lastUsedMinutesAgo: null,
    };
    setKeys((prev) => [newKey, ...prev]);
    setRevealedSecret(secret);
    setPendingName("");
    setPendingEnv("prod");
    setCreateOpen(false);
    toast.success(t.developersPage.keyCreated, {
      description: t.developersPage.keyCreatedDesc,
    });
  }

  function copySecret(secret: string) {
    navigator.clipboard?.writeText(secret).catch(() => {});
    toast(t.developersPage.keyCopied);
  }

  function copySample(text: string, sampleId: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedSample(sampleId);
    window.setTimeout(() => setCopiedSample(null), 1500);
  }

  function revokeKey(key: ApiKey) {
    setKeys((prev) => prev.filter((k) => k.id !== key.id));
    setConfirmRevoke(null);
    toast(t.developersPage.keyRevoked, {
      description: format(t.developersPage.keyRevokedDesc, { name: key.name }),
    });
  }

  const totalOk = usage.reduce((acc, p) => acc + p.ok, 0);
  const totalErrors = usage.reduce((acc, p) => acc + p.errors, 0);

  const samplePh = t.developersPage.samplePlaceholder;
  const curlSample = `curl -X GET "https://api.lumenanalytics.io/v1/metrics/mrr" \\
  -H "Authorization: Bearer ${samplePh}" \\
  -H "Content-Type: application/json"`;
  const nodeSample = `import { Lumen } from "@lumen/sdk";

const lumen = new Lumen({ apiKey: process.env.LUMEN_API_KEY ?? "${samplePh}" });

const mrr = await lumen.metrics.mrr({ range: "30d" });
console.log(mrr.value, mrr.delta);`;
  const pythonSample = `import os, requests

resp = requests.get(
    "https://api.lumenanalytics.io/v1/metrics/mrr",
    headers={"Authorization": f"Bearer {os.environ.get('LUMEN_API_KEY', '${samplePh}')}"},
)
print(resp.json()["value"], resp.json()["delta"])`;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base">
              {t.developersPage.keysTitle}
            </CardTitle>
            <CardDescription>{t.developersPage.keysDesc}</CardDescription>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            {t.developersPage.createKey}
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-border/60">
                <th className="px-2 py-2 font-medium">
                  {t.developersPage.columnName}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.developersPage.columnEnv}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.developersPage.columnPrefix}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.developersPage.columnLastUsed}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t.developersPage.columnCreated}
                </th>
                <th className="px-2 py-2 text-right font-medium" />
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr
                  key={key.id}
                  className="border-b border-border/40 last:border-b-0"
                >
                  <td className="px-2 py-2.5">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm font-medium">{key.name}</span>
                    </div>
                  </td>
                  <td className="px-2 py-2.5">
                    <Badge
                      variant={
                        key.env === "prod"
                          ? "default"
                          : key.env === "stage"
                            ? "warning"
                            : "muted"
                      }
                      className="text-[10px]"
                    >
                      {envShort(key.env)}
                    </Badge>
                  </td>
                  <td className="px-2 py-2.5 font-mono text-[11px] text-muted-foreground">
                    {key.prefix}…
                  </td>
                  <td className="px-2 py-2.5 text-xs text-muted-foreground">
                    {relativeTime(
                      key.lastUsedMinutesAgo,
                      t.developersPage,
                      format,
                    )}
                  </td>
                  <td className="px-2 py-2.5 text-xs text-muted-foreground">
                    {relativeTime(
                      key.createdMinutesAgo,
                      t.developersPage,
                      format,
                    )}
                  </td>
                  <td className="px-2 py-2.5 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 gap-1 text-[11px] text-muted-foreground hover:text-destructive"
                      onClick={() => setConfirmRevoke(key)}
                    >
                      <Trash2 className="h-3 w-3" />
                      {t.developersPage.revokeCta}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr,1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {t.developersPage.usageTitle}
            </CardTitle>
            <CardDescription>{t.developersPage.usageDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 pb-2 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-muted-foreground">
                  {t.developersPage.usageOk}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatNumber(totalOk, false, locale)}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span className="text-muted-foreground">
                  {t.developersPage.usageErrors}
                </span>
                <span className="font-semibold tabular-nums">
                  {formatNumber(totalErrors, false, locale)}
                </span>
              </span>
            </div>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={usage}
                  margin={{ top: 6, right: 4, left: 4, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="okGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="hsl(142 70% 45%)"
                        stopOpacity={0.5}
                      />
                      <stop
                        offset="95%"
                        stopColor="hsl(142 70% 45%)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                    <linearGradient
                      id="errGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="hsl(0 75% 55%)"
                        stopOpacity={0.4}
                      />
                      <stop
                        offset="95%"
                        stopColor="hsl(0 75% 55%)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="hsl(var(--border))"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    fontSize={10}
                    stroke="hsl(var(--muted-foreground))"
                    minTickGap={20}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={10}
                    stroke="hsl(var(--muted-foreground))"
                    width={36}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: "hsl(var(--border))",
                      background: "hsl(var(--popover))",
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="ok"
                    stroke="hsl(142 70% 45%)"
                    fill="url(#okGradient)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="errors"
                    stroke="hsl(0 75% 55%)"
                    fill="url(#errGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {t.developersPage.rateLimitsTitle}
            </CardTitle>
            <CardDescription>
              {t.developersPage.rateLimitsDesc}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {[
              {
                icon: Activity,
                label: t.developersPage.rateRead,
                value: t.developersPage.rateReadValue,
              },
              {
                icon: KeyRound,
                label: t.developersPage.rateWrite,
                value: t.developersPage.rateWriteValue,
              },
              {
                icon: Activity,
                label: t.developersPage.rateAi,
                value: t.developersPage.rateAiValue,
              },
            ].map((r) => {
              const Icon = r.icon;
              return (
                <div
                  key={r.label}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-card/60 px-3 py-2"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-medium">
                    <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    {r.label}
                  </span>
                  <span className="text-xs font-semibold tabular-nums">
                    {r.value}
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t.developersPage.samplesTitle}
          </CardTitle>
          <CardDescription>{t.developersPage.samplesDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="curl">
            <TabsList>
              <TabsTrigger value="curl">
                {t.developersPage.sampleCurl}
              </TabsTrigger>
              <TabsTrigger value="node">
                {t.developersPage.sampleNode}
              </TabsTrigger>
              <TabsTrigger value="python">
                {t.developersPage.samplePython}
              </TabsTrigger>
            </TabsList>
            {[
              { id: "curl", code: curlSample },
              { id: "node", code: nodeSample },
              { id: "python", code: pythonSample },
            ].map((s) => {
              const isCopied = copiedSample === s.id;
              return (
                <TabsContent key={s.id} value={s.id} className="mt-3">
                  <div className="relative rounded-xl border border-border/60 bg-card/60">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="absolute right-2 top-2 h-7 gap-1 text-[11px]"
                      onClick={() => copySample(s.code, s.id)}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3" />
                          {t.developersPage.sampleCopied}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          {t.developersPage.sampleCopy}
                        </>
                      )}
                    </Button>
                    <pre className="overflow-x-auto px-4 pb-4 pt-3 text-[12px] leading-relaxed text-foreground/90">
                      <code className="font-mono">{s.code}</code>
                    </pre>
                  </div>
                </TabsContent>
              );
            })}
          </Tabs>
        </CardContent>
      </Card>

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.developersPage.createKey}</DialogTitle>
            <DialogDescription>
              {t.developersPage.createKeyDesc}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitCreate} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="key-name">
                {t.developersPage.createKeyLabel}
              </Label>
              <Input
                id="key-name"
                required
                value={pendingName}
                onChange={(e) => setPendingName(e.target.value)}
                placeholder="production"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{t.developersPage.createKeyEnvLabel}</Label>
              <Select
                value={pendingEnv}
                onValueChange={(v) => setPendingEnv(v as ApiKeyEnv)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="prod">
                    {t.developersPage.envProd}
                  </SelectItem>
                  <SelectItem value="stage">
                    {t.developersPage.envStage}
                  </SelectItem>
                  <SelectItem value="dev">
                    {t.developersPage.envDev}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="submit">
                <Plus className="h-4 w-4" />
                {t.developersPage.createKeySubmit}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reveal secret */}
      <Dialog
        open={!!revealedSecret}
        onOpenChange={(o) => {
          if (!o) setRevealedSecret(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.developersPage.keyCreated}</DialogTitle>
            <DialogDescription>
              {t.developersPage.keyCreatedDesc}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border/70 bg-muted/40 p-3">
            <div className="overflow-x-auto rounded bg-background/60 px-2.5 py-1.5 [scrollbar-width:thin]">
              <code className="block whitespace-pre font-mono text-[12px] leading-5">{revealedSecret}</code>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="mt-2 w-full"
              onClick={() => revealedSecret && copySecret(revealedSecret)}
            >
              <Copy className="h-3.5 w-3.5" />
              {t.developersPage.sampleCopy}
            </Button>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              type="button"
              onClick={() => setRevealedSecret(null)}
            >
              {t.common.close}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm revoke */}
      <Dialog
        open={!!confirmRevoke}
        onOpenChange={(o) => {
          if (!o) setConfirmRevoke(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {confirmRevoke
                ? format(t.developersPage.confirmRevokeTitle, {
                    name: confirmRevoke.name,
                  })
                : ""}
            </DialogTitle>
            <DialogDescription>
              {t.developersPage.confirmRevokeBody}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setConfirmRevoke(null)}
              type="button"
            >
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              type="button"
              onClick={() => {
                if (confirmRevoke) revokeKey(confirmRevoke);
              }}
            >
              <Trash2 className="h-4 w-4" />
              {t.developersPage.confirmRevokeCta}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
