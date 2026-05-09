import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getDashboardData } from "@/lib/data";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }
  const data = getDashboardData();
  const commandIndex = {
    customers: data.customers.slice(0, 24),
    countries: data.geography.map((g) => ({
      country: g.country,
      flag: g.flag,
    })),
    plans: data.plans.map((p) => ({ plan: p.plan })),
    recentEvents: data.activity.slice(0, 8),
  };
  return (
    <DashboardShell commandIndex={commandIndex}>{children}</DashboardShell>
  );
}
