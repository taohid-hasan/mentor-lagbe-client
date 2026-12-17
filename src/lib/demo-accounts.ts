import type { Role } from "@/types";

/**
 * Demo accounts used by the sign-in quick-fill.
 * These match the seeded users created by the server's `npm run seed`.
 * The seeded password defaults to `Mentor@2026` and can be overridden with
 * `SEED_DEMO_PASSWORD` on the server.
 */
export const DEMO_PASSWORD = "Mentor@2026";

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
    email: "nafis.tutor@mentorlagbe.com",
    description: "Post & manage tuitions",
  },
  {
    role: "student",
    label: "Student",
    email: "ayan.student@mentorlagbe.com",
    description: "Apply & save tuitions",
  },
];
