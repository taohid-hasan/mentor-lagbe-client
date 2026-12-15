import { AdminOverview } from "@/components/dashboard/admin/admin-overview";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export default function AdminDashboardPage() {
  return <AdminOverview />;
}
