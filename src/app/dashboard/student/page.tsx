import { StudentOverview } from "@/components/dashboard/student/student-overview";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export default function StudentDashboardPage() {
  return <StudentOverview />;
}
