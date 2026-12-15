import type { Metadata } from "next";

import { StudentApplications } from "@/components/dashboard/student/student-applications";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "My applications",
  description: "Track tuition applications and withdraw pending requests.",
};

export default function StudentApplicationsPage() {
  return <StudentApplications />;
}
