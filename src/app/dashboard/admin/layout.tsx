import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardPageSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Auth-gated section: it resolves in the browser, so it may block navigation. */
export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Admin dashboard",
    template: "%s | MentorLagbe",
  },
  description: "Review tuitions, manage users and track payments.",
};

/** Admins only — any other role is sent back to its own dashboard. */
export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute roles={["admin"]} fallback={<DashboardPageSkeleton />}>
      {children}
    </ProtectedRoute>
  );
}
