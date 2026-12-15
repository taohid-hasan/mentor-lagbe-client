import type { Metadata } from "next";

import { MyTuitions } from "@/components/dashboard/tutor/my-tuitions";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "My tuitions",
  description: "Edit, close or delete the tuitions you've posted.",
};

export default function MyTuitionsPage() {
  return <MyTuitions />;
}
