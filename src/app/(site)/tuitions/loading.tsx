import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";
import { TuitionsBrowserSkeleton } from "@/components/tuition/tuitions-skeleton";

/** Route-level skeleton shown while `/tuitions` streams in. */
export default function LoadingTuitions() {
  return (
    <>
      <section className="border-b border-border/60 bg-muted/25 py-12 sm:py-14">
        <Container className="flex flex-col gap-3">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="h-4 w-full max-w-2xl" />
        </Container>
      </section>

      <Container className="py-10">
        <TuitionsBrowserSkeleton />
      </Container>
    </>
  );
}
