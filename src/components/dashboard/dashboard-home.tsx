"use client";

import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";

import { RoleBadge } from "@/components/shared/role-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { ROLE_LABELS, roleNavItems } from "@/lib/dashboard-nav";import { formatDate, initialsOf } from "@/lib/format";
import type { Role } from "@/types";

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  student:
    "Track your applications, save tuition posts and keep your profile ready for tutors.",
  tutor:
    "Post tuitions, review applicants and grow your teaching profile from one place.",
  admin:
    "Review new listings, manage accounts and keep an eye on platform payments.",
};

/**
 * Role landing screen (`/dashboard/student|tutor|admin`).
 *
 * Shows profile facts that are already available from the session; the live
 * counters and lists arrive with the role-specific checklist tasks.
 */
export function DashboardHome({ role }: { role: Role }) {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const upcoming = roleNavItems(role).filter((item) => item.soon);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={`${ROLE_LABELS[role]} dashboard`}
        title={`Welcome back, ${firstName}`}
        description={ROLE_DESCRIPTIONS[role]}
        actions={
          <Button
            nativeButton={false}
            className="h-10 gap-1.5 rounded-full px-4"
            render={<Link href="/tuitions" />}
          >
            <Search />
            Browse tuitions
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Plan"
          value={user?.plan === "pro" ? "Pro" : "Free"}
          hint={
            user?.plan === "pro"
              ? "All Pro features unlocked"
              : "Upgrade any time from the pricing page"
          }
          icon={Sparkles}
        />
        <StatCard
          label="Account"
          value={ROLE_LABELS[role]}
          hint={
            user?.emailVerified ? "Email verified" : "Verify your email address"
          }
          icon={BadgeCheck}
        />
        <StatCard
          label="Member since"
          value={formatDate(user?.createdAt) ?? "—"}
          hint="Thanks for being part of MentorLagbe"
          icon={CalendarDays}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="upcoming-heading"
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="upcoming-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Coming to your dashboard
            </h2>
            <Badge
              variant="secondary"
              className="h-5 rounded-full px-2 text-[10px] font-semibold tracking-wide uppercase"
            >
              In progress
            </Badge>
          </div>

          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {upcoming.map((item) => {
              const Icon = item.icon;

              return (
                <li
                  key={item.href}
                  className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-background/60 px-3 py-2.5"
                >
                  <span
                    aria-hidden
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                    {item.label}
                  </span>
                  <span className="shrink-0 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                    Soon
                  </span>
                </li>
              );
            })}

            {upcoming.length === 0 ? (
              <li className="text-sm text-muted-foreground sm:col-span-2">
                Everything here is live — explore the menu on the left.
              </li>
            ) : null}
          </ul>

          <p className="mt-4 text-xs text-muted-foreground">
            New sections unlock as the platform rolls out. Until then, browse
            approved tuitions and keep your profile up to date.
          </p>
        </section>

        <section
          aria-labelledby="account-heading"
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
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
              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1.5">
            <RoleBadge role={user?.role} />
            <Badge
              variant="outline"
              className="h-5 rounded-full px-2 text-[10px] font-semibold tracking-wide uppercase"
            >
              {user?.plan ?? "free"}
            </Badge>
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
      </div>
    </div>
  );
}
