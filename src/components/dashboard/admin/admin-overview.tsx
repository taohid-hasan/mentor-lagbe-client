"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  DollarSign,
  RefreshCw,
  UserRound,
  Users,
} from "lucide-react";

import { AccountCard } from "@/components/dashboard/account-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api";
import { getAdminStats, type AdminStats } from "@/lib/stats";

type QuickAction = {
  label: string;
  description: string;
  href: string;
  icon: typeof Users;
  soon?: boolean;
};

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Manage users",
    description: "Review accounts and update student, tutor or admin roles.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    label: "Tuition approvals",
    description: "Approve or reject tuition posts submitted by tutors.",
    href: "/dashboard/admin/tuitions",
    icon: BadgeCheck,
    soon: true,
  },
  {
    label: "Transactions",
    description: "See every Pro subscription payment processed by Stripe.",
    href: "/dashboard/admin/payments",
    icon: DollarSign,
    soon: true,
  },
  {
    label: "Edit profile",
    description: "Keep your photo, phone and bio up to date.",
    href: "/dashboard/profile",
    icon: UserRound,
  },
];

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** `/dashboard/admin` — platform counters from `GET /admin/stats`. */
export function AdminOverview() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getAdminStats()
      .then((value) => {
        if (cancelled) return;
        setStats(value);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setStats(null);
        setError(
          getErrorMessage(reason, "We couldn't load the platform stats.")
        );
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = !stats && !error;

  function retry() {
    setStats(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title={`Welcome back, ${firstName}`}
        description="Keep an eye on the platform — users, tuition approvals and Pro subscription revenue at a glance."
        actions={
          <Button
            nativeButton={false}
            className="h-10 gap-1.5 rounded-full px-4"
            render={<Link href="/dashboard/admin/users" />}
          >
            <Users />
            Manage users
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-5 py-8 text-center"
        >
          <span
            aria-hidden
            className="inline-flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive"
          >
            <RefreshCw className="size-5" />
          </span>
          <div className="space-y-1">
            <p className="font-heading text-sm font-semibold text-foreground">
              Stats are unavailable right now
            </p>
            <p className="max-w-md text-sm text-muted-foreground">{error}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-9 gap-1.5 rounded-full px-4"
            onClick={retry}
          >
            <RefreshCw />
            Try again
          </Button>
        </div>
      ) : null}

      {stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total users"
            value={stats.totalUsers}
            hint={
              stats.totalUsers === 0
                ? "No accounts have been created yet"
                : `${stats.totalTutors} ${stats.totalTutors === 1 ? "tutor" : "tutors"} on the platform`
            }
            icon={Users}
          />
          <StatCard
            label="Pending approvals"
            value={stats.pendingTuitions}
            hint={
              stats.pendingTuitions === 0
                ? "No tuitions waiting for review"
                : "Tuitions waiting for your review"
            }
            icon={Clock}
          />
          <StatCard
            label="Approved tuitions"
            value={stats.approvedTuitions}
            hint={
              stats.approvedTuitions === 0
                ? "Nothing live on the browse pages yet"
                : "Live on the public browse pages"
            }
            icon={BadgeCheck}
          />
          <StatCard
            label="Total revenue"
            value={formatUsd(stats.totalRevenue)}
            hint="From completed Pro subscriptions"
            icon={DollarSign}
          />
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="admin-quick-actions-heading"
          className="min-w-0 rounded-2xl border border-border/70 bg-card p-5 shadow-sm lg:col-span-2"
        >
          <h2
            id="admin-quick-actions-heading"
            className="font-heading text-base font-semibold text-foreground"
          >
            Quick actions
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage accounts and keep tuition approvals and payments in check.
          </p>

          <ul className="mt-4 grid min-w-0 gap-2 sm:grid-cols-2">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              const body = (
                <>
                  <span
                    aria-hidden
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                      {action.label}
                      {action.soon ? (
                        <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                          Soon
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {action.description}
                    </span>
                  </span>
                  {!action.soon ? (
                    <ArrowRight
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    />
                  ) : null}
                </>
              );

              return (
                <li key={action.href} className="h-full min-w-0">
                  {action.soon ? (
                    <div
                      aria-disabled
                      className="flex h-full items-center gap-3 rounded-xl border border-dashed border-border bg-background/60 px-3 py-2.5 opacity-70"
                    >
                      {body}
                    </div>
                  ) : (
                    <Link
                      href={action.href}
                      className="group flex h-full items-center gap-3 rounded-xl border border-border/70 bg-background/60 px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
                    >
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>

          <p className="mt-4 flex items-start gap-1.5 text-xs text-muted-foreground">
            <Clock aria-hidden className="mt-0.5 size-3.5 shrink-0 text-primary" />
            Only admins can approve tuition posts or change account roles —
            changes take effect immediately.
          </p>
        </section>

        <AccountCard user={user} />
      </div>
    </div>
  );
}
