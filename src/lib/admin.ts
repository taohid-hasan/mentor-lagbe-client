import { api } from "@/lib/api";
import { normalizeTuition } from "@/lib/tuitions";
import type { Plan, Role, Tuition, User } from "@/types";

const ROLES: Role[] = ["student", "tutor", "admin"];

export type AdminTuitionDecision = "approved" | "rejected";

/** One row returned by `GET /admin/payments` (Stripe subscription record). */
export type AdminTransaction = {
  id: string;
  userName: string;
  userEmail: string;
  userRole: Role;
  planName: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paymentStatus: string;
  paidAt?: string;
  createdAt?: string;
};

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function normalizeRole(value: unknown): Role {
  return ROLES.includes(value as Role) ? (value as Role) : "student";
}

function normalizePlan(value: unknown): Plan {
  return value === "pro" ? "pro" : "free";
}

/** Tolerant mapper for the user rows returned by `GET /admin/users`. */
function normalizeAdminUser(raw: unknown): User | null {
  const doc = (raw ?? {}) as Record<string, unknown>;
  const id = asString(doc.id) ?? asString(doc._id);
  const email = asString(doc.email);
  if (!id || !email) return null;

  return {
    id,
    name: asString(doc.name) ?? "",
    email,
    emailVerified: Boolean(doc.emailVerified),
    image: asString(doc.image) ?? null,
    role: normalizeRole(doc.role),
    phone: asString(doc.phone) ?? "",
    bio: asString(doc.bio) ?? "",
    plan: normalizePlan(doc.plan),
    createdAt: asString(doc.createdAt),
    updatedAt: asString(doc.updatedAt),
  };
}

function extractUsers(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const record = payload as { users?: unknown; items?: unknown };
    if (Array.isArray(record.users)) return record.users;
    if (Array.isArray(record.items)) return record.items;
  }
  return [];
}

/** `GET /admin/users` — every account with role, plan and profile basics. */
export async function getAdminUsers(): Promise<User[]> {
  const payload = await api.get<unknown>("/admin/users");

  return extractUsers(payload)
    .map(normalizeAdminUser)
    .filter((user): user is User => Boolean(user));
}

/**
 * `PATCH /admin/users/:id/role` — change a user's platform role.
 * Returns the updated user as saved by the server.
 */
export async function updateUserRole(userId: string, role: Role): Promise<User> {
  const payload = await api.patch<{ user?: unknown }>(
    `/admin/users/${encodeURIComponent(userId)}/role`,
    { body: { role } }
  );

  const updated = normalizeAdminUser(payload?.user ?? payload);
  if (!updated) {
    throw new Error("The server returned an unexpected user payload.");
  }

  return updated;
}

export const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "student", label: "Student" },
  { value: "tutor", label: "Tutor" },
  { value: "admin", label: "Admin" },
];

function extractItems(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const record = payload as { items?: unknown; tuitions?: unknown; payments?: unknown };
    if (Array.isArray(record.items)) return record.items;
    if (Array.isArray(record.tuitions)) return record.tuitions;
    if (Array.isArray(record.payments)) return record.payments;
  }
  return [];
}

/** `GET /admin/tuitions` — every tuition post, newest first. */
export async function getAdminTuitions(status?: "pending" | "approved" | "rejected"): Promise<Tuition[]> {
  const payload = await api.get<unknown>("/admin/tuitions", {
    params: status ? { status } : undefined,
  });

  return extractItems(payload)
    .map(normalizeTuition)
    .filter((tuition) => Boolean(tuition.id));
}

/**
 * `PATCH /admin/tuitions/:id/status` — approve or reject a tuition post.
 * Returns the updated tuition as saved by the server.
 */
export async function updateTuitionApprovalStatus(
  tuitionId: string,
  approvalStatus: AdminTuitionDecision
): Promise<Tuition> {
  const payload = await api.patch<{ item?: unknown }>(
    `/admin/tuitions/${encodeURIComponent(tuitionId)}/status`,
    { body: { approvalStatus } }
  );

  const raw = payload?.item ?? payload;
  const updated = normalizeTuition(raw);
  if (!updated.id) {
    throw new Error("The server returned an unexpected tuition payload.");
  }

  return updated;
}

function asAmount(value: unknown): number {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : 0;
}

function normalizeAdminTransaction(raw: unknown): AdminTransaction | null {
  const doc = (raw ?? {}) as Record<string, unknown>;
  const id = asString(doc.id) ?? asString(doc._id);
  if (!id) return null;

  return {
    id,
    userName: asString(doc.userName) ?? "",
    userEmail: asString(doc.userEmail) ?? "",
    userRole: normalizeRole(doc.userRole),
    planName: asString(doc.planName) ?? "Pro plan",
    amount: asAmount(doc.amount),
    currency: (asString(doc.currency) ?? "usd").toLowerCase(),
    transactionId: asString(doc.transactionId) ?? "",
    stripeSessionId: asString(doc.stripeSessionId) ?? "",
    paymentStatus: (asString(doc.paymentStatus) ?? "pending").toLowerCase(),
    paidAt: asString(doc.paidAt),
    createdAt: asString(doc.createdAt),
  };
}

/** `GET /admin/payments` — every Pro subscription transaction, newest first. */
export async function getAdminTransactions(): Promise<AdminTransaction[]> {
  const payload = await api.get<unknown>("/admin/payments");

  return extractItems(payload)
    .map(normalizeAdminTransaction)
    .filter((item): item is AdminTransaction => Boolean(item));
}

/** USD money formatter used by admin revenue/transaction screens. */
export function formatUsd(amount: number, currency = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: (currency || "usd").toUpperCase(),
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
