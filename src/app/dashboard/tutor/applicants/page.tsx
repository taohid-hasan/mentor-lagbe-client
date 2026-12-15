import type { Metadata } from "next";

import { TutorApplicants } from "@/components/dashboard/tutor/tutor-applicants";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "Applicants",
  description: "Review students and accept or reject their applications.",
};

export default function TutorApplicantsPage() {
  return <TutorApplicants />;
}
