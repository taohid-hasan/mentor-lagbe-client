import type { Metadata } from "next";

import { PostTuitionForm } from "@/components/dashboard/tutor/post-tuition-form";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "Post a tuition",
  description: "Create a new tuition post for students to discover.",
};

export default function PostTuitionPage() {
  return <PostTuitionForm />;
}
