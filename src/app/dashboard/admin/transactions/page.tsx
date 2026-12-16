import type { Metadata } from "next";

import { AdminTransactions } from "@/components/dashboard/admin/admin-transactions";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "Transactions",
  description: "Every Pro subscription payment and the total revenue collected.",
};

export default function AdminTransactionsPage() {
  return <AdminTransactions />;
}
