import type { Metadata } from "next";

import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import {
  WebhooksBoard,
  type WebhookEndpoint,
  type WebhookDelivery,
} from "@/components/dashboard/webhooks-board";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.webhooksTitle,
    description: t.pageMeta.webhooksDescription,
  };
}

const SEED_ENDPOINTS: WebhookEndpoint[] = [
  {
    id: "ep_1",
    url: "https://api.nordstack.dev/lumen/webhook",
    events: [
      "subscription.started",
      "subscription.cancelled",
      "invoice.paid",
      "invoice.failed",
      "alert.triggered",
    ],
    successPct: 99,
    lastDeliveryMinutesAgo: 4,
    status: "active",
  },
  {
    id: "ep_2",
    url: "https://hooks.slack.com/services/T01/B02/XXXX",
    events: ["alert.triggered"],
    successPct: 100,
    lastDeliveryMinutesAgo: 38,
    status: "active",
  },
  {
    id: "ep_3",
    url: "https://staging.atlasops.io/incoming/lumen",
    events: ["customer.created", "subscription.upgraded"],
    successPct: 78,
    lastDeliveryMinutesAgo: 60 * 6,
    status: "failing",
  },
  {
    id: "ep_4",
    url: "https://internal.finance-bot.lumen/webhook",
    events: ["invoice.paid"],
    successPct: 100,
    lastDeliveryMinutesAgo: 60 * 24 * 2,
    status: "paused",
  },
];

const DELIVERY_EVENTS = [
  { event: "subscription.started", url: "api.nordstack.dev/lumen/webhook" },
  { event: "invoice.paid", url: "api.nordstack.dev/lumen/webhook" },
  { event: "alert.triggered", url: "hooks.slack.com/services/T01/B02/XXXX" },
  { event: "invoice.failed", url: "api.nordstack.dev/lumen/webhook" },
  { event: "customer.created", url: "staging.atlasops.io/incoming/lumen" },
  { event: "subscription.upgraded", url: "staging.atlasops.io/incoming/lumen" },
] as const;

function buildDeliveries(): WebhookDelivery[] {
  let seed = 0xa1b2c3;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  }
  const out: WebhookDelivery[] = [];
  let cursor = 1;
  for (let i = 0; i < 24; i += 1) {
    const r = rand();
    const r2 = rand();
    const ev = DELIVERY_EVENTS[i % DELIVERY_EVENTS.length];
    const failing = ev.url.includes("staging.atlasops") && r > 0.3;
    out.push({
      id: `dlv_${i}`,
      endpointId: `ep_${(i % 4) + 1}`,
      endpointUrl: `https://${ev.url}`,
      event: ev.event,
      status: failing ? (r2 > 0.5 ? 502 : 504) : 200,
      latencyMs: Math.round(80 + r2 * 240),
      minutesAgo: cursor,
    });
    cursor += Math.round(2 + r * 30);
  }
  return out;
}

export default function WebhooksPage() {
  const { t } = getServerDictionary();
  const deliveries = buildDeliveries();
  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: t.sidebar.webhooks }]} />
      <PageHeader
        eyebrow={t.webhooksPage.eyebrow}
        title={t.webhooksPage.title}
        description={t.webhooksPage.description}
      />
      <WebhooksBoard
        initialEndpoints={SEED_ENDPOINTS}
        initialDeliveries={deliveries}
      />
    </div>
  );
}
