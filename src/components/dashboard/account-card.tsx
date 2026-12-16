import Link from "next/link";
import { UserRound } from "lucide-react";

import { PlanBadge } from "@/components/shared/plan-badge";
import { RoleBadge } from "@/components/shared/role-badge";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { initialsOf } from "@/lib/format";
import type { User } from "@/types";

/**
 * Sidebar-style card with the signed-in user's name, email, role and plan.
 * Shared by the role overviews so every dashboard looks the same.
 */
export function AccountCard({ user }: { user: User | null | undefined }) {
  return (
    <section
      aria-labelledby="account-heading"
      className="min-w-0 rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
    >
      <h2
        id="account-heading"
        className="font-heading text-base font-semibold text-foreground"
      >
        Your account
      </h2>

      <div className="mt-4 flex items-center gap-3">
        <Avatar size="lg">
          {user?.image ? (
            <AvatarImage src={user.image} alt={user.name} />
          ) : null}
          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
            {initialsOf(user?.name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {user?.name ?? "Signed in"}
          </p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <RoleBadge role={user?.role} />
        <PlanBadge plan={user?.plan} />
        {user?.role === "tutor" && user?.plan === "pro" ? (
          <VerifiedBadge />
        ) : null}
      </div>

      <Button
        variant="outline"
        nativeButton={false}
        className="mt-4 h-9 w-full gap-1.5 rounded-full"
        render={<Link href="/dashboard/profile" />}
      >
        <UserRound />
        Edit profile
      </Button>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">
        Update your photo, phone number and bio.
      </p>
    </section>
  );
}
