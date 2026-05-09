import { PageSkeleton } from "@/components/dashboard/skeletons";

export default function GrowthLoading() {
  return <PageSkeleton kpis={4} charts={2} rows={6} />;
}
