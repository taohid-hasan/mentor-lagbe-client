"use client";

import type { ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { Container } from "@/components/shared/container";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";

/**
 * Chrome shared by every `/dashboard/...` route: collapsible sidebar, sticky
 * topbar and the content area. Role guards live in the nested layouts.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, role } = useAuth();

  return (
    <SidebarProvider>
      <DashboardSidebar user={user} role={role} />

      <SidebarInset className="min-h-svh min-w-0">
        <DashboardTopbar user={user} role={role} />

        <Container size="lg" className="flex flex-1 flex-col py-6 sm:py-8">
          {children}
        </Container>
      </SidebarInset>
    </SidebarProvider>
  );
}
