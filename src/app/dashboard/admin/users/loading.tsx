import { DashboardListSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the admin users list loads. */
export default function AdminUsersLoading() {
  return (
    <DashboardListSkeleton
      label="Loading users"
      rows={6}
      filters
    />
  );
}
