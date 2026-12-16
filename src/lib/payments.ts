import { api } from "@/lib/api";
import type { Payment, Plan, PaymentStatus, Role, VerifyPaymentResponse } from "@/types";

const ROLES: Role[] = ["student", "tutor", "admin"];
const PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "failed", "refunded"];

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function asNumber(value: unknown): number {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : 0;
}

function normalizePayment(raw: unknown): Payment | null {
  if (!raw || typeof raw !== "object") return null;
  const doc = raw as Record<string, unknown>;
  const role = asString(doc.userRole);
  const status = (asString(doc.paymentStatus) ?? "paid").toLowerCase();

  return {
    id: asString(doc.id) ?? asString(doc._id),
    _id: asString(doc._id) ?? asString(doc.id),
    userEmail: asString(doc.userEmail) ?? "",
    userName: asString(doc.userName),
    userRole: ROLES.includes(role as Role) ? (role as Role) : undefined,
    planName: asString(doc.planName),
    amount: asNumber(doc.amount),
    currency: (asString(doc.currency) ?? "usd").toLowerCase(),
    transactionId: asString(doc.transactionId) ?? "",
    stripeSessionId: asString(doc.stripeSessionId) ?? "",
    paymentStatus: PAYMENT_STATUSES.includes(status as PaymentStatus)
      ? (status as PaymentStatus)
      : "paid",
    paidAt: asString(doc.paidAt),
    createdAt: asString(doc.createdAt),
    updatedAt: asString(doc.updatedAt),
  };
}

/**
 * `POST /payments/verify` — confirms the Stripe Checkout session, activates
 * the Pro plan and returns the stored receipt.
 *
 * The server fulfils idempotently: a repeated call for the same session never
 * inserts a second payment and answers `alreadyProcessed: true`.
 */
export async function verifyPayment(sessionId: string): Promise<VerifyPaymentResponse> {
  const payload = await api.post<Record<string, unknown>>("/payments/verify", {
    body: { sessionId },
  });

  const plan: Plan = payload?.plan === "free" ? "free" : "pro";

  return {
    message:
      asString(payload?.message) ?? "Payment verified and Pro plan activated",
    plan,
    alreadyProcessed: payload?.alreadyProcessed === true,
    payment: normalizePayment(payload?.payment),
  };
}
