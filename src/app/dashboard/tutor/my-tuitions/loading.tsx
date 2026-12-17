import { DashboardListSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the tutor's tuitions load. */
export default function MyTuitionsLoading() {
  return (
    <DashboardListSkeleton
      label="Loading your tuitions"
      rows={4}
      filters={false}
    />
  );
}
