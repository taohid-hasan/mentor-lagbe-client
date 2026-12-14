import type { Metadata } from "next";
import { BadgeCheck, RefreshCw, ShieldCheck, Zap } from "lucide-react";

import { PricingPlans } from "@/components/pricing/pricing-plans";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "MentorLagbe pricing — free accounts for every student and tutor, Pro plans from $10/month with unlimited posts, priority booking and more.",
};

const BILLING_POINTS = [
  {
    icon: ShieldCheck,
    title: "Secure Stripe checkout",
    description: "Card details never touch our servers — Stripe handles the payment.",
  },
  {
    icon: RefreshCw,
    title: "Cancel anytime",
    description: "Billed monthly from your dashboard; stop renewing whenever you like.",
  },
  {
    icon: Zap,
    title: "Instant upgrade",
    description: "Plan limits lift the moment payment succeeds — no waiting for approval.",
  },
];

export default function PricingPage() {
  return (
    <>
      <section
        aria-labelledby="pricing-page-heading"
        className="relative isolate overflow-hidden py-14 sm:py-16 lg:py-20"
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_50%_0%,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_65%)]"
        />

        <Container className="flex flex-col gap-9">
          <SectionHeading
            as="h1"
            eyebrow="Pricing"
            title={
              <span id="pricing-page-heading">
                Simple plans for tutors and students
              </span>
            }
            description="Every account starts free. Pro unlocks unlimited tuition posts for tutors, or priority booking and unlimited saved tuitions for students."
          />

          <PricingPlans />
        </Container>
      </section>

      <section
        aria-labelledby="billing-heading"
        className="border-t border-border/60 bg-muted/25 py-12 sm:py-14"
      >
        <Container className="flex flex-col gap-8">
          <h2
            id="billing-heading"
            className="text-center font-heading text-xl font-semibold text-foreground sm:text-2xl"
          >
            Billing, without surprises
          </h2>

          <ul className="grid gap-4 sm:grid-cols-3">
            {BILLING_POINTS.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="flex h-full items-start gap-3 rounded-xl border border-border/70 bg-card p-5 shadow-sm"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon aria-hidden className="size-4" />
                </span>
                <div className="space-y-1">
                  <p className="font-heading text-sm font-semibold text-foreground">
                    {title}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <BadgeCheck aria-hidden className="size-4 text-primary" />
            Payments are processed in USD. Pro applies to the role on your account.
          </p>
        </Container>
      </section>
    </>
  );
}
