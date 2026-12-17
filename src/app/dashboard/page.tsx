import type { Metadata } from "next";

import { DashboardRedirect } from "@/components/dashboard/dashboard-redirect";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your MentorLagbe dashboard.",
};

/**
 * The redirect itself runs once the session is known in the browser, so this
 * route is allowed to block instead of promising an instant static shell.
 */
export const instant = false;

export default function DashboardIndexPage() {
  return <DashboardRedirect />;
}
