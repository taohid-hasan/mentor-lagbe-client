"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { SessionLoading } from "@/components/auth/session-loading";
import { useAuth } from "@/hooks/use-auth";
import { dashboardPathFor } from "@/lib/dashboard";
import type { Role } from "@/types";

export type ProtectedRouteProps = {
  children: React.ReactNode;
  /** Optional allow-list (`["tutor"]`, `["admin"]`). Omit for any signed-in user. */
  roles?: Role[];
  /** Custom UI while the session loads or a redirect is in flight. */
  fallback?: React.ReactNode;
};

/**
 * Client-side auth/role guard.
 *
 * Rules:
 * - While `isPending`, render the loader and NEVER redirect. This is what keeps
 *   a signed-in user on `/dashboard/...` when they hard-refresh the page.
 * - Once the session resolves, anonymous users go to `/sign-in?redirect=<path>`
 *   so they bounce back after logging in.
 * - Signed-in users with the wrong role are sent to their own dashboard.
 */
export function ProtectedRoute({
  children,
  roles,
  fallback,
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, role, isPending } = useAuth();

  const allowedKey = roles?.join(",") ?? "";
  const roleAllowed = allowedKey
    ? Boolean(role && allowedKey.split(",").includes(role))
    : true;

  useEffect(() => {
    // Wait for the session — redirecting earlier would log users out on reload.
    if (isPending) return;

    if (!user) {
      const next =
        pathname && pathname !== "/"
          ? `?redirect=${encodeURIComponent(pathname)}`
          : "";

      router.replace(`/sign-in${next}`);
      return;
    }

    if (!roleAllowed) {
      router.replace(dashboardPathFor(role));
    }
  }, [isPending, user, roleAllowed, pathname, role, router]);

  if (isPending) {
    return fallback ?? <SessionLoading label="Checking your session…" />;
  }

  if (!user) {
    return fallback ?? <SessionLoading label="Redirecting to sign in…" />;
  }

  if (!roleAllowed) {
    return fallback ?? <SessionLoading label="Redirecting to your dashboard…" />;
  }

  return <>{children}</>;
}
