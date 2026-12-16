import Link from "next/link";
import { ArrowLeft, RotateCcw, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * `/payment/cancel`: shown when a student/tutor backs out of Stripe Checkout.
 * Nothing was charged, so the only action is retrying from `/pricing`.
 */
export function PaymentCancel() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <XCircle aria-hidden className="size-7" />
        </span>
        <div className="space-y-1.5">
          <h1
            id="payment-cancel-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground"
          >
            Payment cancelled
          </h1>
          <p className="text-sm text-muted-foreground">
            No charge was made and your plan hasn&apos;t changed. Whenever you&apos;re
            ready, you can pick up the Pro checkout again from the pricing page.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button
          nativeButton={false}
          render={<Link href="/pricing" />}
          className="h-10 gap-1.5 rounded-full px-5"
        >
          <RotateCcw aria-hidden />
          Try again
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/" />}
          className="h-10 gap-1.5 rounded-full px-5"
        >
          <ArrowLeft aria-hidden />
          Back to home
        </Button>
      </div>
    </div>
  );
}
