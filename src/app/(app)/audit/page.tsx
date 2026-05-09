import type { Metadata } from "next";

import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import {
  AuditBoard,
  type AuditEntry,
  type AuditEventKey,
  type Severity,
  type TimelinePoint,
} from "@/components/dashboard/audit-board";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.auditTitle,
    description: t.pageMeta.auditDescription,
  };
}

const ACTORS: { name: string; email: string; initials: string }[] = [
  {
    name: "Mira Okafor",
    email: "demo@lumenanalytics.io",
    initials: "MO",
  },
  {
    name: "Daniel Petrov",
    email: "daniel@lumenanalytics.io",
    initials: "DP",
  },
  {
    name: "Aiko Tanaka",
    email: "aiko@lumenanalytics.io",
    initials: "AT",
  },
  {
    name: "Lukas Becker",
    email: "lukas@lumenanalytics.io",
    initials: "LB",
  },
  {
    name: "Priya Iyer",
    email: "priya@lumenanalytics.io",
    initials: "PI",
  },
  {
    name: "Lumen System",
    email: "system@lumenanalytics.io",
    initials: "LS",
  },
];

type Template = {
  event: AuditEventKey;
  target: string;
  severity: Severity;
};

const TEMPLATES: Template[] = [
  {
    event: "sign_in_success",
    target: "session/web",
    severity: "info",
  },
  {
    event: "sign_in_failed",
    target: "session/web",
    severity: "high",
  },
  {
    event: "role_changed",
    target: "user/aiko@lumenanalytics.io",
    severity: "high",
  },
  {
    event: "member_invited",
    target: "alex@nordstack.dev",
    severity: "medium",
  },
  {
    event: "member_removed",
    target: "user/contractor@former.io",
    severity: "high",
  },
  {
    event: "api_key_created",
    target: "key/lmn_prod_8a…",
    severity: "medium",
  },
  {
    event: "api_key_revoked",
    target: "key/lmn_dev_4b…",
    severity: "medium",
  },
  {
    event: "webhook_added",
    target: "https://api.nordstack.dev/lumen/webhook",
    severity: "low",
  },
  {
    event: "webhook_secret_rotated",
    target: "https://api.nordstack.dev/lumen/webhook",
    severity: "medium",
  },
  {
    event: "webhook_removed",
    target: "https://stale.atlasops.io/webhook",
    severity: "low",
  },
  {
    event: "billing_updated",
    target: "plan/Growth → Scale",
    severity: "medium",
  },
  {
    event: "settings_updated",
    target: "workspace/notifications",
    severity: "info",
  },
  {
    event: "export_csv",
    target: "audit/log",
    severity: "info",
  },
];

const IPS = [
  "203.0.113.42",
  "198.51.100.7",
  "192.0.2.184",
  "203.0.113.91",
  "10.0.42.18",
];

function buildAudit(): {
  entries: AuditEntry[];
  timeline: TimelinePoint[];
} {
  let seed = 0xb33fcafe;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  }
  const entries: AuditEntry[] = [];
  let cursor = 1;
  for (let i = 0; i < 42; i += 1) {
    const tpl = TEMPLATES[Math.floor(rand() * TEMPLATES.length)];
    const actor = ACTORS[Math.floor(rand() * ACTORS.length)];
    const ip = IPS[Math.floor(rand() * IPS.length)];
    entries.push({
      id: `aud_${i}`,
      actor: actor.name,
      actorEmail: actor.email,
      initials: actor.initials,
      event: tpl.event,
      target: tpl.target,
      ip,
      severity: tpl.severity,
      minutesAgo: cursor,
    });
    cursor += Math.round(8 + rand() * 200);
  }

  const today = Date.UTC(2026, 4, 9);
  const days = 14;
  const timeline: TimelinePoint[] = [];
  for (let i = 0; i < days; i += 1) {
    const date = new Date(today - (days - 1 - i) * 24 * 60 * 60 * 1000);
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    timeline.push({
      day: `${month}-${day}`,
      count: Math.round(8 + rand() * 28),
    });
  }
  return { entries, timeline };
}

export default function AuditPage() {
  const { t } = getServerDictionary();
  const { entries, timeline } = buildAudit();

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: t.sidebar.audit }]} />
      <PageHeader
        eyebrow={t.auditPage.eyebrow}
        title={t.auditPage.title}
        description={t.auditPage.description}
      />
      <AuditBoard entries={entries} timeline={timeline} />
    </div>
  );
}
