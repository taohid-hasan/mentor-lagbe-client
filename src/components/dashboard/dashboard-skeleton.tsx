import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/** Eyebrow + title + description placeholder shared by dashboard skeletons. */
function DashboardHeaderSkeleton({
  withActions = false,
}: {
  withActions?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="h-7 w-64 max-w-full" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      {withActions ? (
        <div className="flex shrink-0 gap-2">
          <Skeleton className="h-10 w-24 rounded-full" />
          <Skeleton className="h-10 w-32 rounded-full" />
        </div>
      ) : null}
    </div>
  );
}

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

/** Overview screens: header, stat cards, optional chart panel and two cards. */
export function DashboardOverviewSkeleton({
  stats = 4,
  withChart = false,
  label = "Loading dashboard overview",
}: {
  stats?: number;
  withChart?: boolean;
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex flex-col gap-6"
    >
      <span className="sr-only">{label}…</span>
      <DashboardHeaderSkeleton withActions />
      <div
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          stats >= 4 ? "xl:grid-cols-4" : "lg:grid-cols-3"
        )}
      >
        {Array.from({ length: stats }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      {withChart ? <Skeleton className="h-80 w-full rounded-2xl" /> : null}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    </div>
  );
}

/** Table/list screens: header, optional stat cards, filter pills and rows. */
export function DashboardListSkeleton({
  rows = 5,
  stats = 0,
  filters = true,
  label = "Loading page",
}: {
  rows?: number;
  stats?: number;
  filters?: boolean;
  label?: string;
}) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-6">
      <span className="sr-only">{label}…</span>
      <DashboardHeaderSkeleton />
      {stats > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: stats }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : null}
      <Skeleton className="h-4 w-56 max-w-full" />
      {filters ? (
        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton
              key={index}
              className={cn(
                "h-8 rounded-full",
                index === 0 ? "w-16" : "w-24"
              )}
            />
          ))}
        </div>
      ) : null}
      <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3">
          {Array.from({ length: rows }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Form screens: header with actions plus a main card and side card. */
export function DashboardFormSkeleton({
  mediaSide = "right",
  label = "Loading form",
}: {
  mediaSide?: "left" | "right";
  label?: string;
}) {
  const mainCard = (
    <div className="flex min-w-0 flex-col gap-5 rounded-2xl border border-border/70 bg-card p-5 shadow-sm lg:col-span-2">
      <Skeleton className="h-5 w-40" />
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>
    </div>
  );
  const sideCards = (
    <div className="flex min-w-0 flex-col gap-4">
      <Skeleton className="h-56 w-full rounded-2xl" />
      <Skeleton className="h-32 w-full rounded-2xl" />
    </div>
  );

  return (
    <div role="status" aria-label={label} className="flex flex-col gap-6">
      <span className="sr-only">{label}…</span>
      <DashboardHeaderSkeleton withActions />
      <div className="grid gap-4 lg:grid-cols-3">
        {mediaSide === "left" ? (
          <>
            {sideCards}
            {mainCard}
          </>
        ) : (
          <>
            {mainCard}
            {sideCards}
          </>
        )}
      </div>
    </div>
  );
}
