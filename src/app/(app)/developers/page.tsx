import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import {
  ApiKeysBoard,
  type ApiKey,
  type UsagePoint,
} from "@/components/dashboard/api-keys-board";
import { Button } from "@/components/ui/button";
import { getServerDictionary } from "@/lib/i18n/dictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.developersTitle,
    description: t.pageMeta.developersDescription,
  };
}

const SEED_KEYS: ApiKey[] = [
  {
    id: "k_1",
    name: "production",
    env: "prod",
    prefix: "lmn_prod_8a",
    createdMinutesAgo: 60 * 24 * 41,
    lastUsedMinutesAgo: 3,
  },
  {
    id: "k_2",
    name: "finance-bot",
    env: "prod",
    prefix: "lmn_prod_2c",
    createdMinutesAgo: 60 * 24 * 18,
    lastUsedMinutesAgo: 60 * 6,
  },
  {
    id: "k_3",
    name: "staging",
    env: "stage",
    prefix: "lmn_stage_de",
    createdMinutesAgo: 60 * 24 * 12,
    lastUsedMinutesAgo: 28,
  },
  {
    id: "k_4",
    name: "local-dev",
    env: "dev",
    prefix: "lmn_dev_4b",
    createdMinutesAgo: 60 * 24 * 5,
    lastUsedMinutesAgo: null,
  },
];

function buildUsage(): UsagePoint[] {
  const days = 14;
  const today = Date.UTC(2026, 4, 9);
  const out: UsagePoint[] = [];
  const seedFn = (i: number) => {
    let a = (i + 1) * 0x9e3779b1;
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < days; i += 1) {
    const date = new Date(today - (days - 1 - i) * 24 * 60 * 60 * 1000);
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    const r = seedFn(i);
    const r2 = seedFn(i * 7);
    const ok = Math.round(2400 + r * 1800 + (i % 7 === 6 ? -800 : 0));
    const errors = Math.round(20 + r2 * 60 + (i === 6 ? 80 : 0));
    out.push({ day: `${month}-${day}`, ok, errors });
  }
  return out;
}

export default function DevelopersPage() {
  const { t } = getServerDictionary();
  const usage = buildUsage();

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: t.sidebar.developers }]} />
      <PageHeader
        eyebrow={t.developersPage.eyebrow}
        title={t.developersPage.title}
        description={t.developersPage.description}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/help">
              <BookOpen className="h-4 w-4" />
              {t.developersPage.docsCta}
            </Link>
          </Button>
        }
      />
      <ApiKeysBoard initial={SEED_KEYS} usage={usage} />
    </div>
  );
}
