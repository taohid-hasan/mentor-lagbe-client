import { DashboardListSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the student's saved tuitions load. */
export default function SavedTuitionsLoading() {
  return (
    <DashboardListSkeleton
      label="Loading saved tuitions"
      rows={4}
      filters={false}
    />
  );
}
