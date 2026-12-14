import { Skeleton } from "@/components/ui/skeleton";

/**
 * Content placeholder for dashboard routes: header, three metrics and a panel.
 * Used by `dashboard/loading.tsx` and by the role guards while they resolve.
 */
export function DashboardPageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="flex flex-col gap-6"
    >
      <div className="space-y-2">
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>

      <Skeleton className="h-60 rounded-2xl" />
    </div>
  );
}
