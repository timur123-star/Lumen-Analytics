import { PageSkeleton } from "@/components/dashboard/skeletons";

export default function RevenueLoading() {
  return <PageSkeleton kpis={4} charts={2} rows={5} />;
}
