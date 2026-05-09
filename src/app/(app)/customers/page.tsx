import type { Metadata } from "next";

import { getDashboardData } from "@/lib/data";
import { PageHeader } from "@/components/dashboard/page-header";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { CustomersTable } from "@/components/dashboard/customers-table";
import { InviteTeammateButton } from "@/components/dashboard/invite-teammate-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getServerDictionary } from "@/lib/i18n/dictionary";
import { format } from "@/lib/i18n/format";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = getServerDictionary();
  return {
    title: t.pageMeta.customersTitle,
    description: t.pageMeta.customersDescription,
  };
}

export default function CustomersPage() {
  const { customers } = getDashboardData();
  const { t, locale } = getServerDictionary();
  const active = customers.filter((c) => c.status === "active");
  const trialing = customers.filter((c) => c.status === "trialing");
  const churned = customers.filter((c) => c.status === "churned");
  const totalMrr = active.reduce((acc, c) => acc + c.mrr, 0);

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: t.sidebar.customers }]} />
      <PageHeader
        eyebrow={t.customersPage.eyebrow}
        title={t.customersPage.title}
        description={t.customersPage.description}
        actions={<InviteTeammateButton />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: t.customersPage.statActive,
            value: formatNumber(active.length, false, locale),
            hint: format(t.customersPage.statActiveHint, {
              mrr: formatCurrency(totalMrr, { locale }),
            }),
          },
          {
            label: t.customersPage.statTrialing,
            value: formatNumber(trialing.length, false, locale),
            hint: t.customersPage.statTrialingHint,
          },
          {
            label: t.customersPage.statChurned,
            value: formatNumber(churned.length, false, locale),
            hint: t.customersPage.statChurnedHint,
          },
          {
            label: t.customersPage.statArpu,
            value: formatCurrency(totalMrr / Math.max(active.length, 1), { locale }),
            hint: t.customersPage.statArpuHint,
          },
        ].map((item) => (
          <Card key={item.label}>
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px] font-medium uppercase tracking-[0.16em]">
                {item.label}
              </CardDescription>
              <CardTitle className="text-2xl tabular-nums">
                {item.value}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-muted-foreground">
              {item.hint}
            </CardContent>
          </Card>
        ))}
      </div>

      <CustomersTable customers={customers} />
    </div>
  );
}
