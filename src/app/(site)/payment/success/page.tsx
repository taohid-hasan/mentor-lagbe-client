import type { Metadata } from "next";
import { Suspense } from "react";

import { PaymentResultSkeleton } from "@/components/payment/payment-result-skeleton";
import { PaymentSuccess } from "@/components/payment/payment-success";
import { Container } from "@/components/shared/container";

export const metadata: Metadata = {
  title: "Payment successful",
  description:
    "Your MentorLagbe Pro payment is verified and your plan is active. View your receipt and head to your dashboard.",
};

export default function PaymentSuccessPage() {
  return (
    <section
      aria-labelledby="payment-success-heading"
      className="flex flex-1 items-center py-12 sm:py-16 lg:py-20"
    >
      <Container size="sm">
        <Suspense fallback={<PaymentResultSkeleton />}>
          <PaymentSuccess />
        </Suspense>
      </Container>
    </section>
  );
}
