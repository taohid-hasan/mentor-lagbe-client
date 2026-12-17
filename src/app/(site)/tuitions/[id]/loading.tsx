import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Route-level skeleton shown while `/tuitions/[id]` resolves. */
export default function LoadingTuitionDetails() {
  return (
    <Container className="flex flex-col gap-6 py-8 sm:py-10">
      <Skeleton className="h-4 w-24 rounded-full" />

      <div
        role="status"
        aria-label="Loading tuition details"
        className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]"
      >
        <span className="sr-only">Loading tuition details…</span>
        <div className="flex min-w-0 flex-col gap-6">
          <Skeleton className="aspect-16/9 w-full rounded-2xl sm:aspect-21/9" />
          <div className="space-y-3">
            <Skeleton className="h-5 w-40 rounded-full" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </div>
    </Container>
  );
}
