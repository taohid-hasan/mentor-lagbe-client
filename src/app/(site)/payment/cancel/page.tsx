import type { Metadata } from "next";

import { PaymentCancel } from "@/components/payment/payment-cancel";
import { Container } from "@/components/shared/container";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description:
    "Your Stripe checkout was cancelled — no charge was made. Retry the Pro upgrade from the pricing page anytime.",
};

export default function PaymentCancelPage() {
  return (
    <section
      aria-labelledby="payment-cancel-heading"
      className="flex flex-1 items-center py-12 sm:py-16 lg:py-20"
    >
      <Container size="sm">
        <PaymentCancel />
      </Container>
    </section>
  );
}
