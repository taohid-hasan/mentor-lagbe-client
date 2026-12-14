import { DashboardPageSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Shown while a dashboard route loads (layout and guards stay mounted). */
export default function DashboardLoading() {
  return <DashboardPageSkeleton />;
}
