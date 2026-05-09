import { PageSkeleton } from "@/components/dashboard/skeletons";

export default function ActivityLoading() {
  return <PageSkeleton kpis={3} charts={1} rows={8} />;
}
