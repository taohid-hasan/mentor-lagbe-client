import { DashboardHome } from "@/components/dashboard/dashboard-home";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export default function StudentDashboardPage() {
  return <DashboardHome role="student" />;
}
