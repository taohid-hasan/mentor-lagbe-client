import type { Role } from "@/types";

/**
 * Post-auth landing page for each role.
 *
 * Every role has its own nested dashboard (`/dashboard/student`,
 * `/dashboard/tutor`, `/dashboard/admin`) so sub-routes can be guarded by role;
 * `/dashboard` itself only redirects to the matching one. Centralised here so
 * sign-in, sign-up, the guards and the sidebar all agree.
 */
export const DASHBOARD_PATH: Record<Role, string> = {
  student: "/dashboard/student",
  tutor: "/dashboard/tutor",
  admin: "/dashboard/admin",
};

export function dashboardPathFor(role?: Role | null): string {
  return role ? DASHBOARD_PATH[role] : "/dashboard";
}

/**
 * Accept only same-origin relative paths as `?redirect=` targets so a crafted
 * link can't bounce users to an external site after signing in.
 */
export function safeRedirectPath(value?: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.startsWith("/sign-in") || value.startsWith("/sign-up")) return null;

  return value;
}
