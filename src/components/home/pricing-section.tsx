import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { PricingPlans } from "@/components/pricing/pricing-plans";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Landing-page pricing band (the full comparison lives on `/pricing`). */
export function PricingSection() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="border-y border-border/60 bg-muted/25 py-14 sm:py-16 lg:py-20"
    >
      <Container className="flex flex-col gap-9">
        <SectionHeading
          eyebrow="Pricing"
          title={<span id="pricing-heading">Upgrade only when you need to</span>}
          description="Start free and stay free. Go Pro for unlimited tuition posts or priority booking — billed monthly, cancel anytime."
          action={
            <Link
              href="/pricing"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full")}
            >
              Compare plans
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          }
        />

        <PricingPlans />
      </Container>
    </section>
  );
}
