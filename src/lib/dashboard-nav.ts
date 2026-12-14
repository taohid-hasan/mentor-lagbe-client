import {
  BadgeCheck,
  Bookmark,
  FileText,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  Receipt,
  UserRound,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Role } from "@/types";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /**
   * The section is already part of the menu but its page ships in a later
   * checklist task, so it renders as a disabled item instead of a 404 link.
   */
  soon?: boolean;
};

export type DashboardNavSection = {
  label: string;
  items: DashboardNavItem[];
};

export const ROLE_LABELS: Record<Role, string> = {
  student: "Student",
  tutor: "Tutor",
  admin: "Admin",
};

export const ROLE_HOME: Record<Role, DashboardNavItem> = {
  student: { label: "Overview", href: "/dashboard/student", icon: LayoutDashboard },
  tutor: { label: "Overview", href: "/dashboard/tutor", icon: LayoutDashboard },
  admin: { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
};

const PROFILE_ITEM: DashboardNavItem = {
  label: "Profile",
  href: "/dashboard/profile",
  icon: UserRound,
  soon: true,
};

/** The sidebar menu for each role, in display order. */
export const DASHBOARD_NAV: Record<Role, DashboardNavSection[]> = {
  student: [
    {
      label: "Student",
      items: [
        ROLE_HOME.student,
        {
          label: "My applications",
          href: "/dashboard/student/applications",
          icon: FileText,
          soon: true,
        },
        {
          label: "Saved tuitions",
          href: "/dashboard/student/bookmarks",
          icon: Bookmark,
          soon: true,
        },
      ],
    },
    { label: "Account", items: [PROFILE_ITEM] },
  ],
  tutor: [
    {
      label: "Tutor",
      items: [
        ROLE_HOME.tutor,
        {
          label: "Post a tuition",
          href: "/dashboard/tutor/new",
          icon: PlusCircle,
          soon: true,
        },
        {
          label: "My tuitions",
          href: "/dashboard/tutor/tuitions",
          icon: ListChecks,
          soon: true,
        },
        {
          label: "Applicants",
          href: "/dashboard/tutor/applicants",
          icon: Users,
          soon: true,
        },
      ],
    },
    { label: "Account", items: [PROFILE_ITEM] },
  ],
  admin: [
    {
      label: "Admin",
      items: [
        ROLE_HOME.admin,
        {
          label: "Users",
          href: "/dashboard/admin/users",
          icon: Users,
          soon: true,
        },
        {
          label: "Tuition approvals",
          href: "/dashboard/admin/tuitions",
          icon: BadgeCheck,
          soon: true,
        },
        {
          label: "Transactions",
          href: "/dashboard/admin/payments",
          icon: Receipt,
          soon: true,
        },
      ],
    },
    { label: "Account", items: [PROFILE_ITEM] },
  ],
};

export function roleNavItems(role: Role): DashboardNavItem[] {
  return DASHBOARD_NAV[role].flatMap((section) => section.items);
}

/**
 * Active state for a sidebar item. Overview pages (and any other top-level
 * route) only match exactly so nested pages don't light up two items.
 */
export function isDashboardNavActive(
  role: Role,
  item: DashboardNavItem,
  pathname: string
): boolean {
  if (pathname === item.href) return true;
  if (item.href === ROLE_HOME[role].href) return false;

  return pathname.startsWith(`${item.href}/`);
}

/** Label shown in the topbar for the current route, e.g. "Overview". */
export function currentDashboardSection(role: Role, pathname: string): string {
  const match = roleNavItems(role)
    .filter(
      (item) =>
        pathname === item.href || pathname.startsWith(`${item.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  return match?.label ?? ROLE_LABELS[role];
}
