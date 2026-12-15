import { TutorOverview } from "@/components/dashboard/tutor/tutor-overview";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export default function TutorDashboardPage() {
  return <TutorOverview />;
}
