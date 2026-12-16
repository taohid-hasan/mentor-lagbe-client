import type { Metadata } from "next";

import { SavedTuitions } from "@/components/dashboard/student/saved-tuitions";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "Saved tuitions",
  description: "Bookmarked tuitions you saved for later.",
};

export default function SavedTuitionsPage() {
  return <SavedTuitions />;
}
