import { api } from "@/lib/api";
import type { Plan, Role, User } from "@/types";

const ROLES: Role[] = ["student", "tutor", "admin"];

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
