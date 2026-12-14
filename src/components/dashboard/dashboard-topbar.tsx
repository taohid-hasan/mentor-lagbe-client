"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";

import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggleSlot } from "@/components/shared/theme-toggle-slot";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  currentDashboardSection,
  ROLE_LABELS,
} from "@/lib/dashboard-nav";
import type { Role, User } from "@/types";

type DashboardTopbarProps = {
  user: User | null;
  role: Role | null;
};

/** Sticky dashboard bar: sidebar toggle, current section, theme slot, account. */
export function DashboardTopbar({ user, role }: DashboardTopbarProps) {
  const pathname = usePathname();
  const section = role ? currentDashboardSection(role, pathname) : "Dashboard";

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b border-border/70 bg-background/85 px-3 backdrop-blur-md sm:px-5">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 h-5!" />

      <div className="min-w-0">
        <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          {role ? `${ROLE_LABELS[role]} dashboard` : "Dashboard"}
        </p>
        <p className="truncate text-sm font-semibold text-foreground">
          {section}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <ThemeToggleSlot className="hidden sm:block" />

        <Button
          variant="outline"
          nativeButton={false}
          className="hidden h-9 gap-1.5 rounded-full px-3 sm:inline-flex"
          render={<Link href="/" />}
        >
          <ExternalLink />
          View site
        </Button>

        {user ? <UserMenu user={user} /> : null}
      </div>
    </header>
  );
}
