"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { PlanBadge } from "@/components/shared/plan-badge";
import { RoleBadge } from "@/components/shared/role-badge";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useSignOut } from "@/hooks/use-sign-out";
import {
  DASHBOARD_NAV,
  isDashboardNavActive,
} from "@/lib/dashboard-nav";
import { initialsOf } from "@/lib/format";
import type { Role, User } from "@/types";

type DashboardSidebarProps = {
  user: User | null;
  role: Role | null;
};

/**
 * Role-based dashboard navigation.
 *
 * Desktop: fixed sidebar that collapses to icons (SidebarProvider + cookie).
 * Mobile: the same content rendered inside a Sheet. Items that ship in later
 * tasks stay visible but disabled, never dead links.
 */
export function DashboardSidebar({ user, role }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { signOut, isSigningOut } = useSignOut();
  const sections = role ? DASHBOARD_NAV[role] : [];

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border/70 px-3 py-0">
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:justify-center">
          <Logo size="sm" className="group-data-[collapsible=icon]:hidden" />
          <Logo
            size="sm"
            iconOnly
            className="hidden group-data-[collapsible=icon]:inline-flex"
          />
        </div>
      </SidebarHeader>

      <SidebarContent>
        {sections.map((section) => (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = role
                    ? isDashboardNavActive(role, item, pathname)
                    : false;

                  if (item.soon) {
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          tooltip={`${item.label} — coming soon`}
                          aria-disabled
                          tabIndex={-1}
                          className="pointer-events-none cursor-not-allowed text-sidebar-foreground/60"
                        >
                          <Icon aria-hidden />
                          <span>{item.label}</span>
                          <span className="ml-auto shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase group-data-[collapsible=icon]:hidden">
                            Soon
                          </span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  }

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={active}
                        tooltip={item.label}
                      >
                        <Icon aria-hidden />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-2 border-t border-sidebar-border/70 p-2">
        <Link
          href="/dashboard/profile"
          aria-label="Edit your profile"
          className="rounded-xl border border-sidebar-border/70 bg-sidebar-accent/40 p-2.5 transition-colors hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 focus-visible:outline-none group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0"
        >
          <div className="flex items-center gap-2.5 group-data-[collapsible=icon]:justify-center">
            <Avatar size="default">
              {user?.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : null}
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {initialsOf(user?.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {user?.name ?? "Signed in"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user?.email}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <RoleBadge role={user?.role} />
                <PlanBadge plan={user?.plan} />
                {user?.role === "tutor" && user?.plan === "pro" ? (
                  <VerifiedBadge />
                ) : null}
              </div>
            </div>
          </div>
        </Link>

        <Button
          type="button"
          variant="ghost"
          onClick={() => void signOut()}
          disabled={isSigningOut}
          className="w-full justify-start gap-2 rounded-lg text-sm font-medium text-muted-foreground group-data-[collapsible=icon]:justify-center"
        >
          {isSigningOut ? <Loader2 className="animate-spin" /> : <LogOut />}
          <span className="group-data-[collapsible=icon]:hidden">
            {isSigningOut ? "Signing out…" : "Sign out"}
          </span>
        </Button>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
