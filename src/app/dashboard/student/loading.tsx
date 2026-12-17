import { DashboardOverviewSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the student overview streams in. */
export default function StudentDashboardLoading() {
  return <DashboardOverviewSkeleton label="Loading student dashboard" />;
}
