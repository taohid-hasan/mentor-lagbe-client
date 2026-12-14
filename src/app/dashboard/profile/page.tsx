import type { Metadata } from "next";

import { ProfileForm } from "@/components/dashboard/profile-form";

/** Session-driven screen: it settles in the browser, so it may block. */
export const instant = false;

export const metadata: Metadata = {
  title: "Your profile",
  description: "Update your photo, name, phone number and bio.",
};

export default function ProfilePage() {
  return <ProfileForm />;
}
