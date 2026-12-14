import type { Role } from "@/types";

/**
 * Post-auth landing page for each role.
 * There is one `/dashboard` route whose navigation and content adapt to the
 * role, so every role resolves to the same path — centralised here so the
 * mapping only lives in one place if role-specific dashboards are added.
 */
export const DASHBOARD_PATH: Record<Role, string> = {
  student: "/dashboard",
  tutor: "/dashboard",
  admin: "/dashboard",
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
