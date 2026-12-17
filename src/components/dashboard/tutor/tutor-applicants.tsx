"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  Clock,
  ListChecks,
  Loader2,
  Phone,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ApplicationStatusBadge } from "@/components/dashboard/application-status-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getErrorMessage } from "@/lib/api";
import {
  getTutorApplicants,
  updateApplicationStatus,
  type TutorDecision,
} from "@/lib/applications";
import { formatDate, initialsOf } from "@/lib/format";
import { formatTaka } from "@/lib/tuitions";
import type { Application, ApplicationStatus } from "@/types";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | ApplicationStatus;

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
];

function studentNameOf(application: Application): string {
  return application.studentName?.trim() || "Student";
}

function tuitionTitleOf(application: Application): string {
  return application.tuitionTitle?.trim() || "Tuition";
}

function tuitionHref(application: Application): string {
  return `/tuitions/${application.tuitionId}`;
}

function noteOf(application: Application): string {
  return application.message?.trim() || "";
}

/** `/dashboard/tutor/applicants` — review, accept or reject student applications. */
export function TutorApplicants() {
  const [applications, setApplications] = useState<Application[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [updatingIds, setUpdatingIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    getTutorApplicants()
      .then((items) => {
        if (cancelled) return;
        setApplications(items);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setApplications(null);
        setError(getErrorMessage(reason, "We couldn't load your applicants."));
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = applications === null && !error;

  const counts: Record<StatusFilter, number> = {
    all: applications?.length ?? 0,
    pending: applications?.filter((item) => item.status === "pending").length ?? 0,
    accepted: applications?.filter((item) => item.status === "accepted").length ?? 0,
    rejected: applications?.filter((item) => item.status === "rejected").length ?? 0,
  };

  const visible =
    applications?.filter((item) => filter === "all" || item.status === filter) ??
    [];

  function retry() {
    setApplications(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function handleDecision(application: Application, status: TutorDecision) {
    if (updatingIds.includes(application._id)) return;

    const previousStatus = application.status;
    const name = studentNameOf(application);
    const title = tuitionTitleOf(application);

    setUpdatingIds((ids) => [...ids, application._id]);
    // Optimistic decision — reverted below if the PATCH fails.
    setApplications(
      (items) =>
        items?.map((item) =>
          item._id === application._id ? { ...item, status } : item
        ) ?? items
    );

    try {
      const updated = await updateApplicationStatus(application._id, status);
      setApplications(
        (items) =>
          items?.map((item) =>
            item._id === application._id
              ? updated._id
                ? updated
                : { ...item, status }
              : item
          ) ?? items
      );
      toast.success(
        status === "accepted" ? "Application accepted" : "Application rejected",
        {
          description:
            status === "accepted"
              ? `${name} was accepted for "${title}".`
              : `${name}'s application for "${title}" was rejected.`,
        }
      );
    } catch (reason) {
      setApplications(
        (items) =>
          items?.map((item) =>
            item._id === application._id
              ? { ...item, status: previousStatus }
              : item
          ) ?? items
      );
      toast.error("Couldn't update application", {
        description: getErrorMessage(reason, "Please try again in a moment."),
      });
    } finally {
      setUpdatingIds((ids) => ids.filter((id) => id !== application._id));
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        eyebrow="Tutor dashboard"
        title="Applicants"
        description="Students who applied to your tuitions. Accept or reject pending requests — students see your decision in My applications."
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            className="h-10 gap-1.5 rounded-full px-4"
            render={<Link href="/dashboard/tutor/my-tuitions" />}
          >
            <ListChecks />
            My tuitions
          </Button>
        }
      />

      {loading ? (
        <div
          role="status"
          aria-label="Loading applicants"
          className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : null}

      {error ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RefreshCw />
            </EmptyMedia>
            <EmptyTitle>Applicants are unavailable</EmptyTitle>
            <EmptyDescription>{error}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5 rounded-full px-4"
              onClick={retry}
            >
              <RefreshCw />
              Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}

      {applications && applications.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Users />
            </EmptyMedia>
            <EmptyTitle>No applicants yet</EmptyTitle>
            <EmptyDescription>
              When students apply to your tuitions, they&apos;ll show up here
              so you can accept or reject their requests.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              nativeButton={false}
              className="h-10 gap-1.5 rounded-full px-4"
              render={<Link href="/dashboard/tutor/post-tuition" />}
            >
              Post a tuition
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}

      {applications && applications.length > 0 ? (
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {applications.length}{" "}
              {applications.length === 1 ? "applicant" : "applicants"} ·{" "}
              {counts.pending} pending · {counts.accepted} accepted ·{" "}
              {counts.rejected} rejected
            </p>

            <div
              role="group"
              aria-label="Filter applicants by status"
              className="flex flex-wrap items-center gap-1.5"
            >
              {FILTERS.map((option) => {
                const active = filter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(option.value)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    {option.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold",
                        active
                          ? "bg-black/20 text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {counts[option.value]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {visible.length === 0 ? (
            <Empty className="border border-dashed border-border bg-card py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users />
                </EmptyMedia>
                <EmptyTitle>
                  No {filter === "all" ? "" : `${filter} `}applicants
                </EmptyTitle>
                <EmptyDescription>
                  {filter === "all"
                    ? "No applications match this view yet."
                    : `None of your applications are ${filter} right now. Try another status filter.`}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-full px-4"
                  onClick={() => setFilter("all")}
                >
                  Show all applicants
                </Button>
              </EmptyContent>
            </Empty>
          ) : null}

          {visible.length > 0 ? (
            <>
              {/* Desktop table */}
              <div className="hidden min-w-0 overflow-x-auto rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
                <Table className="min-w-[900px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-4">Student</TableHead>
                      <TableHead className="px-4">Tuition</TableHead>
                      <TableHead className="px-4">Schedule &amp; note</TableHead>
                      <TableHead className="px-4">Applied</TableHead>
                      <TableHead className="px-4">Status</TableHead>
                      <TableHead className="px-4 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visible.map((application) => {
                      const updating = updatingIds.includes(application._id);
                      const note = noteOf(application);
                      return (
                        <TableRow key={application._id}>
                          <TableCell className="max-w-56 px-4 py-3 align-top whitespace-normal">
                            <div className="flex min-w-0 items-start gap-2.5">
                              <span
                                aria-hidden
                                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary"
                              >
                                {initialsOf(
                                  application.studentName ||
                                    application.studentEmail
                                )}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {studentNameOf(application)}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {application.studentEmail || "Email hidden"}
                                </p>
                                {application.studentPhone ? (
                                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                    <Phone
                                      aria-hidden
                                      className="size-3 shrink-0"
                                    />
                                    <a
                                      href={`tel:${application.studentPhone}`}
                                      className="truncate hover:text-primary"
                                    >
                                      {application.studentPhone}
                                    </a>
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="max-w-56 px-4 py-3 align-top whitespace-normal">
                            <Link
                              href={tuitionHref(application)}
                              className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary"
                            >
                              {tuitionTitleOf(application)}
                            </Link>
                            <div className="mt-1.5 flex flex-wrap items-center gap-1">
                              {application.subject ? (
                                <Badge
                                  variant="secondary"
                                  className="h-5 rounded-full px-2 text-[10px] font-medium"
                                >
                                  {application.subject}
                                </Badge>
                              ) : null}
                              {application.monthlyFee !== undefined ? (
                                <span className="text-xs text-muted-foreground">
                                  {formatTaka(application.monthlyFee)} /month
                                </span>
                              ) : null}
                            </div>
                          </TableCell>

                          <TableCell className="max-w-64 px-4 py-3 align-top whitespace-normal">
                            <p className="flex items-start gap-1.5 text-sm text-foreground">
                              <Clock
                                aria-hidden
                                className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                              />
                              <span className="break-words">
                                {application.preferredSchedule ||
                                  "Schedule not specified"}
                              </span>
                            </p>
                            {note ? (
                              <p
                                title={note}
                                className="mt-1 line-clamp-2 text-xs text-muted-foreground"
                              >
                                {note}
                              </p>
                            ) : (
                              <p className="mt-1 text-xs text-muted-foreground italic">
                                No note from the student.
                              </p>
                            )}
                          </TableCell>

                          <TableCell className="px-4 py-3 align-top text-sm whitespace-nowrap text-muted-foreground">
                            {formatDate(application.createdAt) ?? "—"}
                          </TableCell>

                          <TableCell className="px-4 py-3 align-top">
                            <div className="flex items-center gap-1.5">
                              <ApplicationStatusBadge
                                status={application.status}
                              />
                              {updating ? (
                                <Loader2
                                  aria-label="Saving decision"
                                  className="size-3.5 animate-spin text-muted-foreground"
                                />
                              ) : null}
                            </div>
                          </TableCell>

                          <TableCell className="px-4 py-3 text-right align-top">
                            {application.status === "pending" ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  type="button"
                                  className="h-8 gap-1 rounded-full bg-emerald-700 px-3 text-xs text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
                                  onClick={() =>
                                    void handleDecision(application, "accepted")
                                  }
                                >
                                  <Check />
                                  Accept
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="h-8 gap-1 rounded-full border-rose-500/40 px-3 text-xs text-rose-700 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-300 dark:hover:text-rose-300"
                                  onClick={() =>
                                    void handleDecision(application, "rejected")
                                  }
                                >
                                  <X />
                                  Reject
                                </Button>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                Decision saved
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile / tablet cards */}
              <ul className="grid min-w-0 gap-3 lg:hidden">
                {visible.map((application) => {
                  const updating = updatingIds.includes(application._id);
                  const note = noteOf(application);
                  return (
                    <li
                      key={application._id}
                      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
                    >
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span
                            aria-hidden
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                          >
                            {initialsOf(
                              application.studentName || application.studentEmail
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {studentNameOf(application)}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {application.studentEmail || "Email hidden"}
                            </p>
                            {application.studentPhone ? (
                              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                <Phone
                                  aria-hidden
                                  className="size-3 shrink-0"
                                />
                                <a
                                  href={`tel:${application.studentPhone}`}
                                  className="truncate hover:text-primary"
                                >
                                  {application.studentPhone}
                                </a>
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <ApplicationStatusBadge
                            status={application.status}
                          />
                          {updating ? (
                            <Loader2
                              aria-label="Saving decision"
                              className="size-3.5 animate-spin text-muted-foreground"
                            />
                          ) : null}
                        </div>
                      </div>

                      <div className="min-w-0 rounded-xl border border-border/60 bg-background/60 p-3">
                        <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                          Applied to
                        </p>
                        <Link
                          href={tuitionHref(application)}
                          className="mt-0.5 line-clamp-2 text-sm font-medium text-foreground hover:text-primary"
                        >
                          {tuitionTitleOf(application)}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {application.subject ? (
                            <Badge
                              variant="secondary"
                              className="h-5 rounded-full px-2 text-[10px] font-medium"
                            >
                              {application.subject}
                            </Badge>
                          ) : null}
                          {application.monthlyFee !== undefined ? (
                            <span className="text-xs text-muted-foreground">
                              {formatTaka(application.monthlyFee)} /month
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">
                            Preferred schedule
                          </p>
                          <p className="mt-0.5 flex items-start gap-1.5 font-medium text-foreground">
                            <Clock
                              aria-hidden
                              className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                            />
                            <span className="break-words">
                              {application.preferredSchedule ||
                                "Schedule not specified"}
                            </span>
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Note</p>
                          {note ? (
                            <p className="mt-0.5 break-words whitespace-pre-line text-foreground">
                              {note}
                            </p>
                          ) : (
                            <p className="mt-0.5 text-muted-foreground italic">
                              No note from the student.
                            </p>
                          )}
                        </div>
                        <p className="flex items-center gap-1.5 text-muted-foreground">
                          <CalendarDays
                            aria-hidden
                            className="size-3.5 shrink-0"
                          />
                          Applied {formatDate(application.createdAt) ?? "—"}
                        </p>
                      </div>

                      {application.status === "pending" ? (
                        <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
                          <Button
                            type="button"
                            className="h-9 gap-1.5 rounded-full bg-emerald-700 px-3 text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
                            onClick={() =>
                              void handleDecision(application, "accepted")
                            }
                          >
                            <Check />
                            Accept
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            className="h-9 gap-1.5 rounded-full border-rose-500/40 px-3 text-rose-700 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-300 dark:hover:text-rose-300"
                            onClick={() =>
                              void handleDecision(application, "rejected")
                            }
                          >
                            <X />
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <p className="border-t border-border/60 pt-3 text-xs text-muted-foreground">
                          Decision saved — the student can see it in My
                          applications.
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
