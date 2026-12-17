"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { ApplicationStatusBadge } from "@/components/dashboard/application-status-badge";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
  cancelApplication,
  getStudentApplications,
} from "@/lib/applications";
import { formatDate } from "@/lib/format";
import { formatTaka } from "@/lib/tuitions";
import type { Application } from "@/types";

const TUTOR_FALLBACK = "MentorLagbe tutor";
const TITLE_FALLBACK = "Tuition";

function tutorNameOf(application: Application): string {
  return application.tutorName?.trim() || TUTOR_FALLBACK;
}

function tuitionHref(application: Application): string {
  return `/tuitions/${application.tuitionId}`;
}

/** `/dashboard/student/my-applications` — list + withdraw pending requests. */
export function StudentApplications() {
  const [applications, setApplications] = useState<Application[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [target, setTarget] = useState<Application | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getStudentApplications()
      .then((items) => {
        if (cancelled) return;
        setApplications(items);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setApplications(null);
        setError(
          getErrorMessage(reason, "We couldn't load your applications.")
        );
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = applications === null && !error;
  const pendingCount =
    applications?.filter((application) => application.status === "pending")
      .length ?? 0;

  function retry() {
    setApplications(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  function requestCancel(application: Application) {
    setTarget(application);
  }

  async function confirmCancel() {
    if (!target || cancelling) return;

    const application = target;
    setCancelling(true);

    try {
      await cancelApplication(application._id);
      setApplications(
        (items) =>
          items?.filter((item) => item._id !== application._id) ?? items
      );
      setTarget(null);
      toast.success("Application withdrawn", {
        description: `${application.tuitionTitle || TITLE_FALLBACK} was removed from your applications.`,
      });
    } catch (reason) {
      toast.error("Couldn't withdraw application", {
        description: getErrorMessage(reason, "Please try again in a moment."),
      });
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Student dashboard"
        title="My applications"
        description="Every tuition you've applied to, with the tutor's latest decision. Pending requests can be withdrawn any time."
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

      {loading ? (
        <div
          role="status"
          aria-label="Loading applications"
          className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      ) : null}

      {error ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RefreshCw />
            </EmptyMedia>
            <EmptyTitle>Applications are unavailable</EmptyTitle>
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
              <FileText />
            </EmptyMedia>
            <EmptyTitle>No applications yet</EmptyTitle>
            <EmptyDescription>
              Browse tuitions and send your first application — your tutor
              replies will show up here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              nativeButton={false}
              className="h-10 gap-1.5 rounded-full px-4"
              render={<Link href="/tuitions" />}
            >
              <Search />
              Browse tuitions
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}

      {applications && applications.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            {applications.length}{" "}
            {applications.length === 1 ? "application" : "applications"} ·{" "}
            {pendingCount} pending
          </p>

          {/* Desktop table */}
          <div className="hidden min-w-0 overflow-x-auto rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
            <Table className="min-w-[860px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Tuition</TableHead>
                  <TableHead className="px-4">Tutor</TableHead>
                  <TableHead className="px-4">Fee</TableHead>
                  <TableHead className="px-4">Applied</TableHead>
                  <TableHead className="px-4">Status</TableHead>
                  <TableHead className="px-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application._id}>
                    <TableCell className="max-w-64 px-4 py-3 align-top whitespace-normal">
                      <Link
                        href={tuitionHref(application)}
                        className="line-clamp-2 font-medium text-foreground hover:text-primary"
                      >
                        {application.tuitionTitle || TITLE_FALLBACK}
                      </Link>
                      {application.subject ? (
                        <Badge
                          variant="secondary"
                          className="mt-1 h-5 rounded-full px-2 text-[10px] font-medium"
                        >
                          {application.subject}
                        </Badge>
                      ) : null}
                    </TableCell>

                    <TableCell className="max-w-56 px-4 py-3 align-top whitespace-normal">
                      <p className="truncate text-sm font-medium text-foreground">
                        {tutorNameOf(application)}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {application.tutorEmail || "Email hidden"}
                      </p>
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top">
                      <span className="font-medium text-foreground">
                        {formatTaka(application.monthlyFee)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {" "}
                        /month
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top text-sm text-muted-foreground">
                      {formatDate(application.createdAt) ?? "—"}
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top">
                      <ApplicationStatusBadge status={application.status} />
                    </TableCell>

                    <TableCell className="px-4 py-3 text-right align-top">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          nativeButton={false}
                          className="h-8 rounded-full px-3 text-xs"
                          render={<Link href={tuitionHref(application)} />}
                        >
                          View
                        </Button>
                        {application.status === "pending" ? (
                          <Button
                            variant="ghost"
                            className="h-8 gap-1 rounded-full px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => requestCancel(application)}
                          >
                            <Trash2 />
                            Cancel
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <ul className="grid gap-3 lg:hidden">
            {applications.map((application) => (
              <li
                key={application._id}
                className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={tuitionHref(application)}
                      className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary"
                    >
                      {application.tuitionTitle || TITLE_FALLBACK}
                    </Link>
                    {application.subject ? (
                      <Badge
                        variant="secondary"
                        className="mt-1 h-5 rounded-full px-2 text-[10px] font-medium"
                      >
                        {application.subject}
                      </Badge>
                    ) : null}
                  </div>
                  <ApplicationStatusBadge status={application.status} />
                </div>

                <div className="space-y-1 text-sm">
                  <p className="truncate font-medium text-foreground">
                    {tutorNameOf(application)}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {application.tutorEmail || "Email hidden"}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Monthly fee</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {formatTaka(application.monthlyFee)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Applied</dt>
                    <dd className="mt-0.5 flex items-center gap-1 font-medium text-foreground">
                      <CalendarDays aria-hidden className="size-3.5" />
                      {formatDate(application.createdAt) ?? "—"}
                    </dd>
                  </div>
                </dl>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    nativeButton={false}
                    className="h-9 flex-1 rounded-full px-3"
                    render={<Link href={tuitionHref(application)} />}
                  >
                    View tuition
                  </Button>
                  {application.status === "pending" ? (
                    <Button
                      variant="ghost"
                      className="h-9 gap-1.5 rounded-full px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => requestCancel(application)}
                    >
                      <Trash2 />
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <AlertDialog
        open={Boolean(target)}
        onOpenChange={(open) => {
          if (!open && !cancelling) setTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Withdraw this application?</AlertDialogTitle>
            <AlertDialogDescription>
              {target
                ? `"${target.tuitionTitle || TITLE_FALLBACK}" will be removed from your applications. The tutor won't see it anymore.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelling}>
              Keep application
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              className="gap-1.5"
              onClick={() => void confirmCancel()}
              disabled={cancelling}
            >
              {cancelling ? <Loader2 className="animate-spin" /> : <Trash2 />}
              {cancelling ? "Withdrawing…" : "Withdraw application"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
