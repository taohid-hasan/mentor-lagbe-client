"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { dashboardPathFor } from "@/lib/dashboard";

/**
 * Sends signed-in users from `/dashboard` to their role's dashboard.
 * Anonymous users never get here — the dashboard layout guard redirects first.
 */
export function DashboardRedirect() {
  const router = useRouter();
  const { role } = useAuth();

  useEffect(() => {
    if (!role) return;
    router.replace(dashboardPathFor(role));
  }, [role, router]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-1 flex-col items-center justify-center gap-2 py-24 text-sm text-muted-foreground"
    >
      <Loader2 aria-hidden className="size-4 animate-spin" />
      Opening your dashboard…
    </div>
  );
}
