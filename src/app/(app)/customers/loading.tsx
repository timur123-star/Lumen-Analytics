import { PageSkeleton } from "@/components/dashboard/skeletons";

export default function CustomersLoading() {
  return <PageSkeleton kpis={4} charts={0} rows={8} />;
}
