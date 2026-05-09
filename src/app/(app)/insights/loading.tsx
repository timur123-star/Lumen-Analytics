import { PageSkeleton } from "@/components/dashboard/skeletons";

export default function InsightsLoading() {
  return <PageSkeleton kpis={3} charts={2} rows={4} />;
}
