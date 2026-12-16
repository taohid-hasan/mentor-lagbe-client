"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  Eye,
  LayoutDashboard,
  Loader2,
  MapPin,
  RefreshCw,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { TuitionStatusBadge } from "@/components/dashboard/tuition-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getAdminTuitions,
  updateTuitionApprovalStatus,
  type AdminTuitionDecision,
} from "@/lib/admin";
import { getErrorMessage } from "@/lib/api";
import { formatDate, initialsOf } from "@/lib/format";
import { formatMode, formatTaka } from "@/lib/tuitions";
import { cn } from "@/lib/utils";
import type { Tuition, TuitionStatus } from "@/types";

type StatusFilter = "all" | TuitionStatus;

const TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function tutorNameOf(tuition: Tuition): string {
  return tuition.tutorName?.trim() || "MentorLagbe tutor";
}

function classSummary(tuition: Tuition): string {
  return `${tuition.classLevel} · ${formatMode(tuition.mode)}`;
}

/** `/dashboard/admin/tuitions` — review every tuition post and approve/reject. */
export function AdminTuitions() {
  const [tuitions, setTuitions] = useState<Tuition[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState<StatusFilter>("all");
  const [updatingIds, setUpdatingIds] = useState<string[]>([]);
  const [previewId, setPreviewId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getAdminTuitions()
      .then((items) => {
        if (cancelled) return;
        setTuitions(items);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setTuitions(null);
        setError(getErrorMessage(reason, "We couldn't load the tuition list."));
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = tuitions === null && !error;

  const counts: Record<StatusFilter, number> = {
    all: tuitions?.length ?? 0,
    pending: tuitions?.filter((item) => item.approvalStatus === "pending").length ?? 0,
    approved: tuitions?.filter((item) => item.approvalStatus === "approved").length ?? 0,
    rejected: tuitions?.filter((item) => item.approvalStatus === "rejected").length ?? 0,
  };

  const visible =
    tuitions?.filter((item) => tab === "all" || item.approvalStatus === tab) ?? [];
  const preview = previewId
    ? tuitions?.find((item) => item.id === previewId) ?? null
    : null;
  const previewSaving = preview ? updatingIds.includes(preview.id) : false;

  function retry() {
    setTuitions(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function decide(target: Tuition, decision: AdminTuitionDecision) {
    if (target.approvalStatus === decision || updatingIds.includes(target.id)) return;

    const previousStatus = target.approvalStatus;

    setUpdatingIds((ids) => [...ids, target.id]);
    // Optimistic status change — reverted below if the PATCH fails.
    setTuitions(
      (items) =>
        items?.map((item) =>
          item.id === target.id ? { ...item, approvalStatus: decision } : item
        ) ?? items
    );

    try {
      const updated = await updateTuitionApprovalStatus(target.id, decision);
      setTuitions(
        (items) =>
          items?.map((item) =>
            item.id === target.id
              ? { ...item, ...updated, approvalStatus: updated.id ? updated.approvalStatus : decision }
              : item
          ) ?? items
      );
      toast.success(decision === "approved" ? "Tuition approved" : "Tuition rejected", {
        description: `"${target.title}" is now ${decision}.`,
      });
    } catch (reason) {
      setTuitions(
        (items) =>
          items?.map((item) =>
            item.id === target.id ? { ...item, approvalStatus: previousStatus } : item
          ) ?? items
      );
      toast.error("Couldn't update tuition status", {
        description: getErrorMessage(reason, "Please try again in a moment."),
      });
    } finally {
      setUpdatingIds((ids) => ids.filter((id) => id !== target.id));
    }
  }

  function renderActions(tuition: Tuition, className?: string) {
    const updating = updatingIds.includes(tuition.id);
    return (
      <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 rounded-full px-3 text-xs"
          onClick={() => setPreviewId(tuition.id)}
        >
          <Eye />
          Preview
        </Button>
        <Button
          type="button"
          size="sm"
          className="h-8 gap-1.5 rounded-full bg-emerald-700 px-3 text-xs text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
          disabled={updating || tuition.approvalStatus === "approved"}
          onClick={() => void decide(tuition, "approved")}
        >
          {updating ? <Loader2 className="animate-spin" /> : <Check />}
          Approve
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 rounded-full border-rose-500/40 px-3 text-xs text-rose-700 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-300 dark:hover:text-rose-300"
          disabled={updating || tuition.approvalStatus === "rejected"}
          onClick={() => void decide(tuition, "rejected")}
        >
          {updating ? <Loader2 className="animate-spin" /> : <X />}
          Reject
        </Button>
      </div>
    );
  }

  const panel =
    visible.length === 0 ? (
      <Empty className="border border-dashed border-border bg-card py-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookOpen />
          </EmptyMedia>
          <EmptyTitle>
            No {tab === "all" ? "tuitions" : `${tab} tuitions`} yet
          </EmptyTitle>
          <EmptyDescription>
            {tab === "all"
              ? "Tuition posts will show up here as soon as tutors publish them."
              : `No tuition posts are ${tab} right now. Try another tab.`}
          </EmptyDescription>
        </EmptyHeader>
        {tab !== "all" ? (
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-full px-4"
              onClick={() => setTab("all")}
            >
              Show all tuitions
            </Button>
          </EmptyContent>
        ) : null}
      </Empty>
    ) : (
      <>
        {/* Desktop table */}
        <div className="hidden min-w-0 overflow-x-auto rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                <TableHead className="px-4">Tuition</TableHead>
                <TableHead className="px-4">Tutor</TableHead>
                <TableHead className="px-4">Fee</TableHead>
                <TableHead className="px-4">Posted</TableHead>
                <TableHead className="px-4">Status</TableHead>
                <TableHead className="px-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((tuition) => {
                const updating = updatingIds.includes(tuition.id);
                return (
                  <TableRow key={tuition.id}>
                    <TableCell className="max-w-64 px-4 py-3 align-top whitespace-normal">
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-medium text-foreground">
                          {tuition.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant="secondary"
                            className="h-5 rounded-full px-2 text-[10px] font-medium"
                          >
                            {tuition.subject}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {classSummary(tuition)}
                          </span>
                        </div>
                        {tuition.location ? (
                          <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                            <MapPin aria-hidden className="size-3 shrink-0" />
                            {tuition.location}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>

                    <TableCell className="max-w-52 px-4 py-3 align-top whitespace-normal">
                      <div className="flex min-w-0 items-start gap-2">
                        <span
                          aria-hidden
                          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary"
                        >
                          {initialsOf(tuition.tutorName || tuition.tutorEmail || "T")}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {tutorNameOf(tuition)}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {tuition.tutorEmail || "—"}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top text-sm font-semibold whitespace-nowrap text-foreground">
                      {formatTaka(tuition.budget)}
                      <span className="block text-[11px] font-normal text-muted-foreground">
                        /month
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top text-sm whitespace-nowrap text-muted-foreground">
                      {formatDate(tuition.createdAt) ?? "—"}
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top">
                      <div className="flex items-center gap-1.5">
                        <TuitionStatusBadge status={tuition.approvalStatus} />
                        {updating ? (
                          <Loader2
                            aria-label="Saving tuition status"
                            className="size-3.5 animate-spin text-muted-foreground"
                          />
                        ) : null}
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top">
                      {renderActions(tuition, "justify-end")}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Mobile / tablet cards */}
        <ul className="grid min-w-0 gap-3 lg:hidden">
          {visible.map((tuition) => {
            const updating = updatingIds.includes(tuition.id);
            return (
              <li
                key={tuition.id}
                className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
              >
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold break-words text-foreground">
                      {tuition.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        className="h-5 rounded-full px-2 text-[10px] font-medium"
                      >
                        {tuition.subject}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {classSummary(tuition)}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <TuitionStatusBadge status={tuition.approvalStatus} />
                    {updating ? (
                      <Loader2
                        aria-label="Saving tuition status"
                        className="size-3.5 animate-spin text-muted-foreground"
                      />
                    ) : null}
                  </div>
                </div>

                <div className="flex min-w-0 items-start gap-2.5 rounded-xl border border-border/60 bg-background/60 px-3 py-2">
                  <span
                    aria-hidden
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary"
                  >
                    {initialsOf(tuition.tutorName || tuition.tutorEmail || "T")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">
                      {tutorNameOf(tuition)}
                    </p>
                    <p className="break-all text-[11px] text-muted-foreground">
                      {tuition.tutorEmail || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-semibold text-foreground">
                    <Wallet aria-hidden className="size-3.5 shrink-0" />
                    {formatTaka(tuition.budget)}
                    <span className="font-normal text-muted-foreground">/month</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarDays aria-hidden className="size-3.5 shrink-0" />
                    {formatDate(tuition.createdAt) ?? "—"}
                  </span>
                  {tuition.location ? (
                    <span className="flex min-w-0 items-center gap-1.5">
                      <MapPin aria-hidden className="size-3.5 shrink-0" />
                      <span className="truncate">{tuition.location}</span>
                    </span>
                  ) : null}
                </div>

                {renderActions(tuition)}
              </li>
            );
          })}
        </ul>
      </>
    );

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title="Tuition approvals"
        description="Review every tuition submitted by tutors — preview the full details, then approve it for the public browse pages or reject it."
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            className="h-10 gap-1.5 rounded-full px-4"
            render={<Link href="/dashboard/admin" />}
          >
            <LayoutDashboard />
            Overview
          </Button>
        }
      />

      {loading ? (
        <div
          role="status"
          aria-label="Loading tuitions"
          className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
        >
          {Array.from({ length: 4 }).map((_, index) => (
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
            <EmptyTitle>Tuitions are unavailable</EmptyTitle>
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

      {tuitions && tuitions.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookOpen />
            </EmptyMedia>
            <EmptyTitle>No tuitions yet</EmptyTitle>
            <EmptyDescription>
              Tuition posts will show up here as soon as tutors publish them.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}

      {tuitions && tuitions.length > 0 ? (
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-sm text-muted-foreground">
              {counts.all} {counts.all === 1 ? "tuition" : "tuitions"} ·{" "}
              {counts.pending} pending · {counts.approved} approved ·{" "}
              {counts.rejected} rejected
            </p>

            <Tabs
              value={tab}
              onValueChange={(value) => setTab(value as StatusFilter)}
              className="min-w-0 gap-0"
            >
              <TabsList
                aria-label="Filter tuitions by approval status"
                className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl p-1 sm:w-fit"
              >
                {TABS.map((option) => {
                  const active = tab === option.value;
                  return (
                    <TabsTrigger
                      key={option.value}
                      value={option.value}
                      className="h-8 flex-none gap-1.5 rounded-full px-3 text-xs font-medium data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground"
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
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              <TabsContent value={tab} className="mt-4 min-w-0">
                {panel}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      ) : null}

      <Dialog
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) setPreviewId(null);
        }}
      >
        <DialogContent className="max-h-[92vh] gap-0 overflow-hidden p-0 sm:max-w-2xl">
          {preview ? (
            <div className="flex max-h-[92vh] min-w-0 flex-col">
              <DialogHeader className="border-b border-border/60 px-5 py-4 pr-12">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-lg leading-snug">
                    {preview.title}
                  </DialogTitle>
                  <TuitionStatusBadge status={preview.approvalStatus} />
                </div>
                <DialogDescription>
                  Posted by {tutorNameOf(preview)}
                  {preview.tutorEmail ? ` · ${preview.tutorEmail}` : ""}
                </DialogDescription>
              </DialogHeader>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="secondary"
                    className="h-5 rounded-full px-2 text-[10px] font-medium"
                  >
                    {preview.subject}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="h-5 rounded-full px-2 text-[10px] font-medium"
                  >
                    {preview.classLevel}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="h-5 rounded-full px-2 text-[10px] font-medium"
                  >
                    {formatMode(preview.mode)}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="h-5 rounded-full px-2 text-[10px] font-medium"
                  >
                    {preview.isActive ? "Active" : "Closed"}
                  </Badge>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      <Wallet aria-hidden className="size-3" />
                      Monthly fee
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-foreground">
                      {formatTaka(preview.budget)}
                      <span className="text-xs font-normal text-muted-foreground">
                        {" "}
                        /month
                      </span>
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      <Clock aria-hidden className="size-3" />
                      Schedule
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {preview.daysPerWeek
                        ? `${preview.daysPerWeek} ${preview.daysPerWeek === 1 ? "day" : "days"} per week`
                        : "Flexible"}
                      {preview.duration ? ` · ${preview.duration}` : ""}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      <MapPin aria-hidden className="size-3" />
                      Location
                    </dt>
                    <dd className="mt-1 text-sm font-medium break-words text-foreground">
                      {preview.location || "Not specified"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      <CalendarDays aria-hidden className="size-3" />
                      Posted
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {formatDate(preview.createdAt) ?? "—"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      <UserRound aria-hidden className="size-3" />
                      Tutor
                    </dt>
                    <dd className="mt-1 min-w-0 text-sm font-medium text-foreground">
                      <span className="block truncate">{tutorNameOf(preview)}</span>
                      <span className="block break-all text-xs font-normal text-muted-foreground">
                        {preview.tutorEmail || "—"}
                      </span>
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/60 px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                      <UserRound aria-hidden className="size-3" />
                      Students needed
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {preview.studentsNeeded ?? "Not specified"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4">
                  <h3 className="font-heading text-sm font-semibold text-foreground">
                    Description
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                    {preview.description || "No description was provided."}
                  </p>
                </div>
              </div>

              <DialogFooter className="m-0 rounded-none border-border/60 bg-muted/30 px-5 py-4">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 rounded-full px-4"
                  onClick={() => setPreviewId(null)}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 gap-1.5 rounded-full border-rose-500/40 px-4 text-rose-700 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-300 dark:hover:text-rose-300"
                  disabled={previewSaving || preview.approvalStatus === "rejected"}
                  onClick={() => void decide(preview, "rejected")}
                >
                  {previewSaving ? <Loader2 className="animate-spin" /> : <X />}
                  Reject
                </Button>
                <Button
                  type="button"
                  className="h-10 gap-1.5 rounded-full bg-emerald-700 px-4 text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
                  disabled={previewSaving || preview.approvalStatus === "approved"}
                  onClick={() => void decide(preview, "approved")}
                >
                  {previewSaving ? <Loader2 className="animate-spin" /> : <Check />}
                  Approve
                </Button>
              </DialogFooter>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
