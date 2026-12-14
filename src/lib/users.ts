import { api } from "@/lib/api";
import type { Plan, Role, UpdateProfileInput, User } from "@/types";

const ROLES: Role[] = ["student", "tutor", "admin"];

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

/** Tolerant mapper for the API's user shape (`{ user }` + `_id` alias). */
export function normalizeUser(raw: unknown): User | null {
  if (!raw || typeof raw !== "object") return null;

  const doc = raw as Record<string, unknown>;
  const email = asString(doc.email);
  const name = asString(doc.name);

  if (!email || !name) return null;

  const role = ROLES.includes(doc.role as Role) ? (doc.role as Role) : "student";
  const plan: Plan = doc.plan === "pro" ? "pro" : "free";

  return {
    id: asString(doc.id) ?? asString(doc._id) ?? email,
    name,
    email,
    emailVerified: Boolean(doc.emailVerified),
    image: asString(doc.image) ?? null,
    role,
    phone: asString(doc.phone) ?? "",
    bio: asString(doc.bio) ?? "",
    plan,
    createdAt: asString(doc.createdAt),
    updatedAt: asString(doc.updatedAt),
  };
}

/**
 * `PATCH /users/me` — updates name, phone, bio and/or the image URL.
 * Returns the saved profile as stored by the API.
 */
export async function updateProfile(input: UpdateProfileInput): Promise<User> {
  const payload = await api.patch<{ user?: unknown }>("/users/me", {
    body: input,
  });

  const user = normalizeUser(payload?.user ?? payload);

  if (!user) {
    throw new Error("Profile saved, but the server response was invalid.");
  }

  return user;
}
