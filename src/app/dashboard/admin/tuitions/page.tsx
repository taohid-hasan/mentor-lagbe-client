import type { Metadata } from "next";

import { AdminTuitions } from "@/components/dashboard/admin/admin-tuitions";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "Tuition approvals",
  description: "Review every tuition post and approve or reject it.",
};

export default function AdminTuitionsPage() {
  return <AdminTuitions />;
}
