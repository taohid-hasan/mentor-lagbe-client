"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  ReceiptText,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { PlanBadge } from "@/components/shared/plan-badge";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { clearJwtCache, getErrorMessage, isApiError } from "@/lib/api";
import { dashboardPathFor } from "@/lib/dashboard";
import { formatDate, formatUsd } from "@/lib/format";
import { verifyPayment } from "@/lib/payments";
import { cn } from "@/lib/utils";
import type { VerifyPaymentResponse } from "@/types";

/* -------------------------------------------------------------------------- */
/*                       One verification call per session                     */
/* -------------------------------------------------------------------------- */

const verificationCache = new Map<string, Promise<VerifyPaymentResponse>>();
const toastedSessions = new Set<string>();

/**
 * Deduplicates concurrent/remounted verification calls for the same Stripe
 * session (React StrictMode, fast back/forward). Failed attempts are evicted so
 * "Try again" issues a fresh request; successes stay cached so a re-mount never
 * POSTs twice. A hard reload starts a fresh call — the server answers
 * `alreadyProcessed: true` without inserting another payment.
 */
function verifyOnce(sessionId: string): Promise<VerifyPaymentResponse> {
  const cached = verificationCache.get(sessionId);
  if (cached) return cached;

  const request = verifyPayment(sessionId)
    .then((result) => {
      if (!toastedSessions.has(sessionId)) {
        toastedSessions.add(sessionId);
        toast.success(
          result.alreadyProcessed ? "Payment already verified" : "Payment confirmed",
          {
            description: result.alreadyProcessed
              ? "Your Pro plan is already active on this account."
              : "Welcome to MentorLagbe Pro — your plan is active now.",
          }
        );
      }
      return result;
    })
    .catch((error: unknown) => {
      verificationCache.delete(sessionId);
      toast.error("Payment verification failed", {
        description: getErrorMessage(
          error,
          "We couldn't verify your payment. Please try again."
        ),
      });
      throw error;
    });

  verificationCache.set(sessionId, request);
  return request;
}

/* -------------------------------------------------------------------------- */
/*                                 Error states                               */
/* -------------------------------------------------------------------------- */

type FailureKind = "missing" | "unauthorized" | "unpaid" | "forbidden" | "generic";

type Failure = { kind: FailureKind; message: string };

const FAILURE_COPY: Record<
  FailureKind,
  { title: string; icon: typeof AlertCircle }
> = {
  missing: { title: "Missing payment session", icon: AlertCircle },
  unauthorized: { title: "Sign in to verify your payment", icon: Lock },
  unpaid: { title: "Payment not completed", icon: Clock },
  forbidden: { title: "This session belongs to another account", icon: ShieldAlert },
  generic: { title: "We couldn't verify your payment", icon: CreditCard },
};

function classifyFailure(error: unknown): Failure {
  if (isApiError(error)) {
    const message = error.message || "We couldn't verify your payment. Please try again.";

    if (error.status === 401) return { kind: "unauthorized", message };
    if (error.status === 403) return { kind: "forbidden", message };
    if (error.status === 400) {
      return /not been completed|not completed|unpaid/i.test(message)
        ? { kind: "unpaid", message }
        : { kind: "generic", message };
    }
    return { kind: "generic", message };
  }

  return {
    kind: "generic",
    message: getErrorMessage(error, "We couldn't verify your payment. Please try again."),
  };
}

const MISSING_SESSION_MESSAGE =
  "No payment session was found in this link. If you completed a payment, check your dashboard or contact support.";

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

type Status = "verifying" | "success" | "error";

function readSessionId(searchParams: ReturnType<typeof useSearchParams>): string {
  return (
    searchParams.get("session_id")?.trim() ||
    searchParams.get("sessionId")?.trim() ||
    ""
  );
}

/**
 * `/payment/success` client screen: reads `session_id`, verifies it once via
 * `POST /payments/verify`, refreshes the session so the Pro plan/badges update
 * everywhere, and shows the payment receipt (or a recoverable error state).
 */
export function PaymentSuccess() {
  const searchParams = useSearchParams();
  const sessionId = readSessionId(searchParams);
  const { user, role, refetch } = useAuth();

  const [status, setStatus] = useState<Status>(sessionId ? "verifying" : "error");
  const [result, setResult] = useState<VerifyPaymentResponse | null>(null);
  const [failure, setFailure] = useState<Failure | null>(
    sessionId ? null : { kind: "missing", message: MISSING_SESSION_MESSAGE }
  );
  const [attempt, setAttempt] = useState(0);

  const refetchRef = useRef(refetch);
  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    verifyOnce(sessionId)
      .then(async (verified) => {
        // The JWT embeds the plan, so drop it before re-reading the session —
        // the navbar, sidebar and cards then pick up the new Pro plan.
        clearJwtCache();
        await refetchRef.current().catch(() => {});

        if (cancelled) return;
        setResult(verified);
        setFailure(null);
        setStatus("success");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setFailure(classifyFailure(error));
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [sessionId, attempt]);

  const retry = () => {
    if (!sessionId) return;
    setFailure(null);
    setResult(null);
    setStatus("verifying");
    setAttempt((count) => count + 1);
  };

  const dashboardHref = role ? dashboardPathFor(role) : "/dashboard";
  const signInHref = sessionId
    ? `/sign-in?redirect=${encodeURIComponent(
        `/payment/success?session_id=${encodeURIComponent(sessionId)}`
      )}`
    : "/sign-in";

  if (status === "verifying") {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-2xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-8">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Loader2 aria-hidden className="size-7 animate-spin" />
        </span>
        <div className="space-y-1.5">
          <h1
          id="payment-success-heading"
          className="font-heading text-2xl font-bold tracking-tight text-foreground"
        >
            Verifying your payment…
          </h1>
          <p className="text-sm text-muted-foreground">
            Confirming your Stripe checkout and activating your Pro plan. Please
            don&apos;t close this page.
          </p>
        </div>
        <p className="inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3 py-1 text-[11px] font-medium text-muted-foreground">
          <Lock aria-hidden className="size-3" />
          Secured by Stripe
        </p>
      </div>
    );
  }

  if (status === "error") {
    const activeFailure: Failure = failure ?? {
      kind: "generic",
      message: "We couldn't verify your payment. Please try again.",
    };
    const { title, icon: Icon } = FAILURE_COPY[activeFailure.kind];
    const canRetry = activeFailure.kind !== "missing" && Boolean(sessionId);

    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-6 rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Icon aria-hidden className="size-7" />
          </span>
          <div className="space-y-1.5">
            <h1
          id="payment-success-heading"
          className="font-heading text-2xl font-bold tracking-tight text-foreground"
        >
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">{activeFailure.message}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          {activeFailure.kind === "unauthorized" ? (
            <Button
              nativeButton={false}
              render={<Link href={signInHref} />}
              className="h-10 gap-1.5 rounded-full px-5"
            >
              Sign in to continue
              <ArrowRight aria-hidden />
            </Button>
          ) : null}

          {canRetry ? (
            <Button
              type="button"
              onClick={retry}
              className="h-10 gap-1.5 rounded-full px-5"
            >
              <RotateCcw aria-hidden />
              Try again
            </Button>
          ) : null}

          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/pricing" />}
            className="h-10 gap-1.5 rounded-full px-5"
          >
            Back to pricing
          </Button>

          {activeFailure.kind !== "unauthorized" ? (
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href={dashboardHref} />}
              className="h-10 gap-1.5 rounded-full px-5"
            >
              Go to dashboard
            </Button>
          ) : null}
        </div>

        {activeFailure.kind !== "missing" && sessionId ? (
          <p className="text-center text-[11px] break-all text-muted-foreground">
            Session reference: <span className="font-mono">{sessionId}</span>
          </p>
        ) : null}
      </div>
    );
  }

  const payment = result?.payment ?? null;
  const isTutor = (user?.role ?? role) === "tutor";
  const isPro = user?.plan === "pro" || result?.plan === "pro";
  const planName =
    payment?.planName?.trim() ||
    (isTutor ? "Pro Tutor" : "Pro Student");
  const amountLabel = payment ? formatUsd(payment.amount, payment.currency) : null;
  const transactionId =
    payment?.transactionId?.trim() ||
    payment?.stripeSessionId?.trim() ||
    sessionId;
  const paidOn = formatDate(payment?.paidAt ?? payment?.createdAt);
  const accountEmail = payment?.userEmail?.trim() || user?.email || "";
  const paymentStatus = payment?.paymentStatus ?? "paid";

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 aria-hidden className="size-7" />
        </span>
        <div className="space-y-1.5">
          <h1
          id="payment-success-heading"
          className="font-heading text-2xl font-bold tracking-tight text-foreground"
        >
            Payment successful
          </h1>
          <p className="text-sm text-muted-foreground">
            {result?.message || "Your Pro plan is active. Enjoy every Pro benefit right away."}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <PlanBadge plan="pro" />
          {isTutor && isPro ? <VerifiedBadge /> : null}
        </div>
      </div>

      {result?.alreadyProcessed ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-3 text-xs text-muted-foreground"
        >
          <Sparkles aria-hidden className="mt-0.5 size-3.5 shrink-0 text-primary" />
          This checkout was already verified earlier, so no second charge was made.
          Your Pro plan stays active.
        </p>
      ) : null}

      <section
        aria-labelledby="receipt-heading"
        className="rounded-xl border border-border/70 bg-muted/20 p-4 sm:p-5"
      >
        <h2
          id="receipt-heading"
          className="flex items-center gap-1.5 font-heading text-sm font-semibold text-foreground"
        >
          <ReceiptText aria-hidden className="size-4 text-primary" />
          Payment receipt
        </h2>

        <dl className="mt-4 divide-y divide-border/60 text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Plan</dt>
            <dd className="text-right font-medium text-foreground">{planName}</dd>
          </div>

          {amountLabel ? (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="text-right font-semibold text-foreground">
                {amountLabel}
              </dd>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">Status</dt>
            <dd className="text-right">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase",
                  paymentStatus === "paid"
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                    : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                )}
              >
                {paymentStatus === "paid"
                  ? "Paid"
                  : paymentStatus.charAt(0).toUpperCase() + paymentStatus.slice(1)}
              </span>
            </dd>
          </div>

          {accountEmail ? (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Account</dt>
              <dd className="min-w-0 text-right font-medium break-all text-foreground">
                {accountEmail}
              </dd>
            </div>
          ) : null}

          {transactionId ? (
            <div className="flex items-start justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-muted-foreground">Transaction ID</dt>
              <dd className="min-w-0 text-right font-mono text-xs break-all text-foreground">
                {transactionId}
              </dd>
            </div>
          ) : null}

          {paidOn ? (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Date</dt>
              <dd className="text-right font-medium text-foreground">{paidOn}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button
          nativeButton={false}
          render={<Link href={dashboardHref} />}
          className="h-10 gap-1.5 rounded-full px-5"
        >
          Go to dashboard
          <ArrowRight aria-hidden />
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/pricing" />}
          className="h-10 gap-1.5 rounded-full px-5"
        >
          View plans
        </Button>
      </div>
    </div>
  );
}
