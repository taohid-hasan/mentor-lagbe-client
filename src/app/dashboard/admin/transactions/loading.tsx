import { DashboardListSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the admin transactions load. */
export default function AdminTransactionsLoading() {
  return (
    <DashboardListSkeleton
      label="Loading transactions"
      rows={5}
      stats={3}
      filters={false}
    />
  );
}
