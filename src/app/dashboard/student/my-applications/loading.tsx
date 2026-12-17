import { DashboardListSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the student's applications load. */
export default function StudentApplicationsLoading() {
  return (
    <DashboardListSkeleton
      label="Loading your applications"
      rows={4}
      filters={false}
    />
  );
}
