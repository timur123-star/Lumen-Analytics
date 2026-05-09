import { PageSkeleton } from "@/components/dashboard/skeletons";

export default function Loading() {
  return <PageSkeleton kpis={3} charts={1} rows={6} />;
}
