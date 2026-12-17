import { DashboardListSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the tutor's applicants load. */
export default function TutorApplicantsLoading() {
  return (
    <DashboardListSkeleton
      label="Loading applicants"
      rows={4}
      filters
    />
  );
}
