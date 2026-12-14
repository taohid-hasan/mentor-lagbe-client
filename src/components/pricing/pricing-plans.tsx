"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Check,
  GraduationCap,
  Info,
  Loader2,
  Sparkles,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { api, getErrorMessage, isApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { CheckoutResponse, Plan, Role } from "@/types";

type Audience = "tutor" | "student";

type PlanCard = {
  tier: Plan;
  name: string;
  price: number;
  period: string;
  tagline: string;
  features: string[];
};

const AUDIENCE_COPY: Record<Audience, { label: string; description: string }> = {
  tutor: {
    label: "Tutors",
    description: "Publish batches, manage applicants and stand out with a verified badge.",
  },
  student: {
    label: "Students",
    description: "Apply faster, keep every tuition you like saved and book with priority.",
  },
};

const PLANS: Record<Audience, PlanCard[]> = {
  tutor: [
    {
      tier: "free",
      name: "Free",
      price: 0,
      period: "forever",
      tagline: "Everything you need to test the waters.",
      features: [
        "Post up to 2 tuitions",
        "Applicant management",
        "Standard listing placement",
        "Reviews from accepted students",
      ],
    },
    {
      tier: "pro",
      name: "Pro Tutor",
      price: 15,
      period: "per month",
      tagline: "For tutors running multiple batches.",
      features: [
        "Unlimited tuition posts",
        "Verified Pro badge on every listing",
        "Priority placement in search",
        "Fast-track admin approval",
      ],
    },
  ],
  student: [
    {
      tier: "free",
      name: "Free",
      price: 0,
      period: "forever",
      tagline: "Apply, track and review — no card needed.",
      features: [
        "Unlimited tuition applications",
        "Save up to 5 tuitions",
        "Application status tracking",
        "Reviews for accepted tuitions",
      ],
    },
    {
      tier: "pro",
      name: "Pro Student",
      price: 10,
      period: "per month",
      tagline: "For students applying to many tuitions.",
      features: [
        "Priority booking on new tuitions",
        "Unlimited saved tuitions",
        "Early access to fresh listings",
        "Pro student badge on applications",
      ],
    },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  student: "Student",
  tutor: "Tutor",
  admin: "Admin",
};

/**
 * Pricing cards for both audiences with a Tutors/Students toggle.
 *
 * Checkout is a single `POST /payments/checkout` (the server derives the plan
 * from the signed-in user's role) followed by a redirect to Stripe.
 */
export function PricingPlans() {
  const { user } = useAuth();
  const [audience, setAudience] = useState<Audience | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const activeAudience: Audience =
    audience ?? (user?.role === "student" ? "student" : "tutor");

  const roleMismatch = Boolean(user && user.role !== activeAudience);
  const roleLabel = user ? ROLE_LABEL[user.role] : null;
  const isPro = user?.plan === "pro";
  const otherAudienceLabel =
    AUDIENCE_COPY[activeAudience === "tutor" ? "student" : "tutor"];

  const subscribe = async () => {
    if (checkingOut) return;
    setCheckingOut(true);

    try {
      const { url } = await api.post<CheckoutResponse>("/payments/checkout");

      if (!url) {
        throw new Error("Stripe did not return a checkout URL.");
      }

      toast.success("Opening Stripe checkout…", {
        description: "You'll come back here after payment.",
      });
      window.location.assign(url);
    } catch (error) {
      const message =
        isApiError(error) && error.status === 404
          ? "Checkout isn't available yet — the payment service is still being set up."
          : getErrorMessage(
              error,
              "We couldn't start checkout. Please try again."
            );
      toast.error("Checkout failed", { description: message });
      setCheckingOut(false);
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-8">
      {/* Tutors / Students toggle */}
      <div
        role="group"
        aria-label="Choose the plans to view"
        className="inline-flex rounded-full border border-border bg-muted/60 p-1"
      >
        {(Object.keys(AUDIENCE_COPY) as Audience[]).map((option) => {
          const Icon = option === "tutor" ? GraduationCap : Users;
          const selected = activeAudience === option;

          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => setAudience(option)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                selected
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon aria-hidden className="size-4" />
              {AUDIENCE_COPY[option].label}
            </button>
          );
        })}
      </div>

      <p className="-mt-3 max-w-xl text-center text-sm text-muted-foreground">
        {AUDIENCE_COPY[activeAudience].description}
      </p>

      {roleMismatch ? (
        <div
          role="status"
          className="flex max-w-xl items-start gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-left text-xs text-muted-foreground"
        >
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            {user?.role === "admin" ? (
              <>Admin accounts manage MentorLagbe and can&apos;t subscribe to a plan.</>
            ) : (
              <>
                Your account is a {roleLabel} account, so you can&apos;t subscribe
                on this tab.{" "}
                <button
                  type="button"
                  onClick={() =>
                    setAudience(activeAudience === "tutor" ? "student" : "tutor")
                  }
                  className="font-semibold text-primary underline underline-offset-2"
                >
                  Show {otherAudienceLabel.label.toLowerCase()} plans
                </button>
              </>
            )}
          </p>
        </div>
      ) : null}

      <div className="grid w-full gap-5 md:grid-cols-2">
        {PLANS[activeAudience].map((plan) => {
          const pro = plan.tier === "pro";

          return (
            <article
              key={`${activeAudience}-${plan.tier}`}
              aria-current={
                user?.plan === plan.tier && !roleMismatch ? "true" : undefined
              }
              className={cn(
                "relative flex h-full flex-col gap-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8",
                pro
                  ? "border-primary/40 ring-1 ring-primary/15"
                  : "border-border/70"
              )}
            >
              {pro ? (
                <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground shadow-sm">
                  <Sparkles aria-hidden className="size-3" />
                  Most popular
                </span>
              ) : null}

              <header className="space-y-2">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {plan.name}
                </h3>
                <p className="flex items-baseline gap-1.5">
                  <span className="font-heading text-4xl font-bold tracking-tight text-foreground">
                    ${plan.price}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {plan.period}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">{plan.tagline}</p>
              </header>

              <ul className="flex flex-1 flex-col gap-2.5">
                {plan.features.map((feature, index) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm">
                    <span
                      className={cn(
                        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full",
                        pro && index < 2
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary"
                      )}
                    >
                      <Check aria-hidden className="size-2.5" />
                    </span>
                    <span
                      className={cn(
                        "text-muted-foreground",
                        pro && index < 2 && "font-medium text-foreground"
                      )}
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto space-y-2">
                <PlanAction
                  pro={pro}
                  roleMismatch={roleMismatch}
                  isPro={isPro}
                  signedIn={Boolean(user)}
                  checkingOut={checkingOut}
                  onSubscribe={subscribe}
                />
                <p className="text-center text-[11px] text-muted-foreground">
                  {pro
                    ? "Secure Stripe checkout · cancel anytime"
                    : "No card required"}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

type PlanActionProps = {
  pro: boolean;
  roleMismatch: boolean;
  isPro: boolean;
  signedIn: boolean;
  checkingOut: boolean;
  onSubscribe: () => void;
};

function PlanAction({
  pro,
  roleMismatch,
  isPro,
  signedIn,
  checkingOut,
  onSubscribe,
}: PlanActionProps) {
  const baseClass =
    "h-11 w-full rounded-full text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:shrink-0";

  // Signed out (or the session is still resolving): free plan → sign-up,
  // Pro → sign-in, which doubles as the "wait for session" state because the
  // sign-in page bounces already-signed-in users to their dashboard.
  if (!signedIn) {
    return pro ? (
      <Link
        href="/sign-in?redirect=%2Fpricing"
        className={cn(
          "inline-flex items-center justify-center gap-2 bg-primary px-4 font-medium text-primary-foreground transition-colors hover:bg-primary/80",
          baseClass
        )}
      >
        Sign in to subscribe
        <ArrowRight aria-hidden />
      </Link>
    ) : (
      <Link
        href="/sign-up"
        className={cn(
          "inline-flex items-center justify-center gap-2 border border-border bg-background px-4 font-medium text-foreground transition-colors hover:bg-muted",
          baseClass
        )}
      >
        Create free account
      </Link>
    );
  }

  // Signed in but looking at the other role's plans (or an admin account).
  if (roleMismatch) {
    return (
      <Button type="button" variant="outline" className={baseClass} disabled>
        Unavailable for your role
      </Button>
    );
  }

  if (isPro) {
    return (
      <Button type="button" variant="outline" className={baseClass} disabled>
        {pro ? (
          <>
            <Check aria-hidden />
            Current plan
          </>
        ) : (
          "Included in Pro"
        )}
      </Button>
    );
  }

  if (!pro) {
    return (
      <Button type="button" variant="outline" className={baseClass} disabled>
        Current plan
      </Button>
    );
  }

  return (
    <Button
      type="button"
      className={baseClass}
      onClick={onSubscribe}
      disabled={checkingOut}
    >
      {checkingOut ? (
        <>
          <Loader2 className="animate-spin" />
          Opening Stripe…
        </>
      ) : (
        <>
          Subscribe with Stripe
          <ArrowRight aria-hidden />
        </>
      )}
    </Button>
  );
}
