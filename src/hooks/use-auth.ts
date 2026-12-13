"use client";

import { useEffect, useMemo, useRef } from "react";

import { authClient } from "@/lib/auth-client";
import { clearJwtCache } from "@/lib/api";
import type { Plan, Role, User } from "@/types";

const ROLES: Role[] = ["student", "tutor", "admin"];

function normalizeRole(value: unknown): Role {
  return ROLES.includes(value as Role) ? (value as Role) : "student";
}

function normalizePlan(value: unknown): Plan {
  return value === "pro" ? "pro" : "free";
}

export type UseAuthResult = {
  /** Session user, or `null` when signed out. */
  user: User | null;
  /** Convenience role getter, `null` when signed out. */
  role: Role | null;
  /** `true` while the session is still loading (use for skeletons/guards). */
  isPending: boolean;
  isAuthenticated: boolean;
  /** Re-read the session from the server. */
  refetch: () => Promise<void>;
};

/**
 * Single auth entry point for client components.
 *
 * Waits for the session before redirecting so private routes don't bounce to
 * `/sign-in` on a hard reload.
 *
 * ```tsx
 * const { user, role, isPending } = useAuth();
 * ```
 */
export function useAuth(): UseAuthResult {
  const { data, isPending, refetch } = authClient.useSession();

  const user = useMemo<User | null>(() => {
    const sessionUser = data?.user;
    if (!sessionUser) return null;

    return {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      emailVerified: sessionUser.emailVerified,
      image: sessionUser.image ?? null,
      role: normalizeRole(sessionUser.role),
      phone: sessionUser.phone ?? "",
      bio: sessionUser.bio ?? "",
      plan: normalizePlan(sessionUser.plan),
      createdAt: sessionUser.createdAt ? String(sessionUser.createdAt) : undefined,
      updatedAt: sessionUser.updatedAt ? String(sessionUser.updatedAt) : undefined,
    };
  }, [data]);

  // The JWT embeds role/plan, so drop the cached token whenever they change
  // (sign-in, sign-out, profile or role update) — but not on first mount.
  const signature = user ? `${user.id}:${user.role}:${user.plan}` : "anonymous";
  const lastSignature = useRef(signature);

  useEffect(() => {
    if (lastSignature.current !== signature) {
      clearJwtCache();
      lastSignature.current = signature;
    }
  }, [signature]);

  return {
    user,
    role: user?.role ?? null,
    isPending,
    isAuthenticated: Boolean(user),
    refetch: async () => {
      await refetch();
    },
  };
}
