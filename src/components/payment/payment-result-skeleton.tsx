import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder card while `useSearchParams` resolves on the payment result page. */
export function PaymentResultSkeleton() {
  return (
    <div
      aria-hidden
      className="mx-auto w-full max-w-xl rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-col items-center gap-3.5 text-center">
        <Skeleton className="size-14 rounded-full" />
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-4 w-full max-w-sm" />
        <Skeleton className="h-4 w-3/4 max-w-xs" />
      </div>

      <div className="mt-6 space-y-3 rounded-xl border border-border/60 p-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        ))}
      </div>

      <Skeleton className="mt-6 h-10 w-full rounded-full" />
    </div>
  );
}
