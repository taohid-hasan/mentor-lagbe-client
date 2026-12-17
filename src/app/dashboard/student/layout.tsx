import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardPageSkeleton } from "@/components/dashboard/dashboard-skeleton";

/** Auth-gated section: it resolves in the browser, so it may block navigation. */
export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Student dashboard",
    template: "%s | MentorLagbe",
  },
  description: "Track tuition applications and saved tuitions.",
};

/** Students only — any other role is sent back to its own dashboard. */
export default function StudentDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute roles={["student"]} fallback={<DashboardPageSkeleton />}>
      {children}
    </ProtectedRoute>
  );
}
