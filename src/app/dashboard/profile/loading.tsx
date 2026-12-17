import { DashboardFormSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Skeleton shown while the profile form loads. */
export default function ProfileLoading() {
  return <DashboardFormSkeleton mediaSide="left" label="Loading profile" />;
}
