import type { Metadata } from "next";

import { AdminUsers } from "@/components/dashboard/admin/admin-users";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "Users",
  description: "Review every MentorLagbe account and manage user roles.",
};

export default function AdminUsersPage() {
  return <AdminUsers />;
}
