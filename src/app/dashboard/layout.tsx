import type { ReactNode } from "react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { SessionLoading } from "@/components/auth/session-loading";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/**
 * Dashboard chrome + sign-in guard. Role-specific guards live in the nested
 * `student`, `tutor` and `admin` layouts so each section can only be opened by
 * its own role.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute fallback={<SessionLoading label="Loading your dashboard…" />}>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedRoute>
  );
}
