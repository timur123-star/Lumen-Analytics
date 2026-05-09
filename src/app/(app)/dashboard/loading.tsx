import { PageSkeleton } from "@/components/dashboard/skeletons";

export default function DashboardLoading() {
  return <PageSkeleton kpis={4} charts={2} rows={6} />;
}
