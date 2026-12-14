import { Skeleton } from "@/components/ui/skeleton";
import { TuitionCardSkeleton } from "@/components/tuition/tuition-card";

/** Placeholder matching the browse filter bar's height. */
export function TuitionFiltersSkeleton() {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))_auto]">
        <Skeleton className="h-11 w-full rounded-full sm:col-span-2 xl:col-span-1" />
        <Skeleton className="h-11 w-full rounded-full" />
        <Skeleton className="h-11 w-full rounded-full" />
        <Skeleton className="h-11 w-full rounded-full" />
        <Skeleton className="h-11 w-full rounded-full xl:w-24" />
      </div>
    </div>
  );
}

export function TuitionsResultsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, index) => (
          <TuitionCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

/** Everything below the page heading, used as the Suspense fallback. */
export function TuitionsBrowserSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <span className="sr-only">Loading tuitions…</span>
      <TuitionFiltersSkeleton />
      <Skeleton className="h-4 w-40" />
      <TuitionsResultsSkeleton count={count} />
    </div>
  );
}
