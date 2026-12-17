import { DashboardOverviewSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the admin overview streams in. */
export default function AdminDashboardLoading() {
  return (
    <DashboardOverviewSkeleton
      label="Loading admin dashboard"
      withChart
    />
  );
}
