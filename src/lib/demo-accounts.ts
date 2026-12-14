import type { Role } from "@/types";

/**
 * Demo accounts used by the sign-in quick-fill.
 * The server seed script (S14) must create these same emails/password.
 */
export const DEMO_PASSWORD = "password123";

export type DemoAccount = {
  role: Role;
  label: string;
  email: string;
  description: string;
};

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "admin",
    label: "Admin",
    email: "admin@mentorlagbe.com",
    description: "Approvals & payments",
  },
  {
    role: "tutor",
    label: "Tutor",
    email: "tutor@mentorlagbe.com",
    description: "Post & manage tuitions",
  },
  {
    role: "student",
    label: "Student",
    email: "student@mentorlagbe.com",
    description: "Apply & save tuitions",
  },
];
