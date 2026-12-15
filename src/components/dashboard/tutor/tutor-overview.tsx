"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  ListChecks,
  PlusCircle,
  RefreshCw,
  Sparkles,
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
import { getTutorStats, type TutorStats } from "@/lib/stats";

type QuickAction = {
  label: string;
  description: string;
  href: string;
  icon: typeof PlusCircle;
  soon?: boolean;
};

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Post a tuition",
    description: "Publish a new tuition for students to discover.",
    href: "/dashboard/tutor/post-tuition",
    icon: PlusCircle,
  },
  {
    label: "My tuitions",
    description: "Edit, pause or delete the posts you've created.",
    href: "/dashboard/tutor/tuitions",
    icon: ListChecks,
    soon: true,
  },
  {
    label: "Applicants",
    description: "Review students and accept or reject requests.",
    href: "/dashboard/tutor/applicants",
    icon: Users,
    soon: true,
  },
  {
    label: "Edit profile",
    description: "Keep your photo, phone and bio up to date.",
    href: "/dashboard/profile",
    icon: UserRound,
  },
];

/** `/dashboard/tutor` — tuition + applicant counters from `GET /tutor/stats`. */
export function TutorOverview() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const [stats, setStats] = useState<TutorStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getTutorStats()
      .then((value) => {
        if (cancelled) return;
        setStats(value);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setStats(null);
        setError(
          getErrorMessage(reason, "We couldn't load your tutoring stats.")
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
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Tutor dashboard"
        title={`Welcome back, ${firstName}`}
        description="Post tuitions, track who applied and keep your tutoring profile ready for students."
        actions={
          <Button
            nativeButton={false}
            className="h-10 gap-1.5 rounded-full px-4"
            render={<Link href="/dashboard/tutor/post-tuition" />}
          >
            <PlusCircle />
            Post a tuition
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
            label="Total posted"
            value={stats.totalTuitions}
            hint={
              stats.totalTuitions === 0
                ? "You haven't posted a tuition yet"
                : "Tuitions you've created"
            }
            icon={ListChecks}
          />
          <StatCard
            label="Active & approved"
            value={stats.activeApproved}
            hint={
              stats.activeApproved === 0
                ? "Nothing live for students yet"
                : "Visible to students right now"
            }
            icon={BadgeCheck}
          />
          <StatCard
            label="Total applicants"
            value={stats.totalApplicants}
            hint={
              stats.totalApplicants === 0
                ? "No students have applied yet"
                : "Students who applied to your tuitions"
            }
            icon={Users}
          />
          <StatCard
            label="Current plan"
            value={stats.plan === "pro" ? "Pro" : "Free"}
            hint={
              stats.plan === "pro"
                ? "Unlimited tuition posts unlocked"
                : "Free plan includes up to 2 tuition posts"
            }
            icon={Sparkles}
          />
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="quick-actions-heading"
          className="min-w-0 rounded-2xl border border-border/70 bg-card p-5 shadow-sm lg:col-span-2"
        >
          <h2
            id="quick-actions-heading"
            className="font-heading text-base font-semibold text-foreground"
          >
            Quick actions
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Everything you need to manage your tuition posts and applicants.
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
            New tuition posts stay pending until an admin approves them, then
            appear in the public browse pages.
          </p>
        </section>

        <AccountCard user={user} />
      </div>
    </div>
  );
}
