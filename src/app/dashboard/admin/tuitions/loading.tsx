import { DashboardListSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the admin tuition approvals load. */
export default function AdminTuitionsLoading() {
  return (
    <DashboardListSkeleton
      label="Loading tuitions"
      rows={6}
      filters
    />
  );
}
