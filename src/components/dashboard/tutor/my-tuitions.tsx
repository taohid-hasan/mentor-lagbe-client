"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ListChecks,
  Loader2,
  MapPin,
  Pencil,
  PlusCircle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { EditTuitionDialog } from "@/components/dashboard/tutor/edit-tuition-dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { TuitionStatusBadge } from "@/components/dashboard/tuition-status-badge";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import {
  deleteTuition,
  getTutorTuitions,
  toggleTuitionActive,
} from "@/lib/tutor";
import { formatMode, formatTaka } from "@/lib/tuitions";
import type { Tuition } from "@/types";

function scheduleLabel(tuition: Tuition): string {
  return tuition.daysPerWeek
    ? `${tuition.daysPerWeek} ${tuition.daysPerWeek === 1 ? "day" : "days"} / week`
    : "Flexible schedule";
}

function tuitionHref(tuition: Tuition): string {
  return `/tuitions/${tuition.id}`;
}

/**
 * `/dashboard/tutor/my-tuitions` — every post the tutor created.
 * Edit opens a prefilled dialog, Delete confirms first, the switch toggles
 * Active ↔ Closed optimistically (rolled back if the API rejects it).
 */
export function MyTuitions() {
  const [tuitions, setTuitions] = useState<Tuition[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editTarget, setEditTarget] = useState<Tuition | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Tuition | null>(null);
  const [togglingIds, setTogglingIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    getTutorTuitions()
      .then((items) => {
        if (cancelled) return;
        setTuitions(items);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setTuitions(null);
        setError(getErrorMessage(reason, "We couldn't load your tuitions."));
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = tuitions === null && !error;
  const activeCount = tuitions?.filter((item) => item.isActive).length ?? 0;
  const pendingCount =
    tuitions?.filter((item) => item.approvalStatus === "pending").length ?? 0;

  function retry() {
    setTuitions(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function handleToggle(tuition: Tuition) {
    if (togglingIds.includes(tuition.id)) return;

    const nextActive = !tuition.isActive;
    setTogglingIds((ids) => [...ids, tuition.id]);
    // Optimistic flip — reverted below if the PATCH fails.
    setTuitions((items) =>
      items?.map((item) =>
        item.id === tuition.id ? { ...item, isActive: nextActive } : item
      ) ?? items
    );

    try {
      const updated = await toggleTuitionActive(tuition._id || tuition.id);
      setTuitions(
        (items) =>
          items?.map((item) =>
            item.id === tuition.id
              ? updated.id
                ? updated
                : { ...item, isActive: nextActive }
              : item
          ) ?? items
      );
      toast.success(nextActive ? "Tuition activated" : "Tuition closed", {
        description: nextActive
          ? `"${tuition.title}" is active and visible to students once approved.`
          : `"${tuition.title}" is now closed and hidden from students.`,
      });
    } catch (reason) {
      setTuitions(
        (items) =>
          items?.map((item) =>
            item.id === tuition.id
              ? { ...item, isActive: tuition.isActive }
              : item
          ) ?? items
      );
      toast.error("Couldn't update tuition status", {
        description: getErrorMessage(reason, "Please try again in a moment."),
      });
    } finally {
      setTogglingIds((ids) => ids.filter((id) => id !== tuition.id));
    }
  }

  function handleSaved(updated: Tuition, targetId: string) {
    setTuitions(
      (items) =>
        items?.map((item) =>
          item.id === targetId || item.id === updated.id ? updated : item
        ) ?? items
    );
    setEditTarget(null);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    const target = deleteTarget;
    const snapshot = tuitions ?? [];
    setDeleteTarget(null);
    // Optimistic removal — restored if the DELETE fails.
    setTuitions(
      (items) => items?.filter((item) => item.id !== target.id) ?? items
    );

    try {
      await deleteTuition(target._id || target.id);
      toast.success("Tuition deleted", {
        description: `"${target.title}" was permanently removed.`,
      });
    } catch (reason) {
      setTuitions(snapshot);
      toast.error("Couldn't delete tuition", {
        description: getErrorMessage(reason, "Please try again in a moment."),
      });
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        eyebrow="Tutor dashboard"
        title="My tuitions"
        description="Edit details, close applications or remove a post. Closed tuitions stay in your list but disappear from student browse."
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
        <div
          role="status"
          aria-label="Loading tuitions"
          className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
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
              <ListChecks />
            </EmptyMedia>
            <EmptyTitle>No tuitions yet</EmptyTitle>
            <EmptyDescription>
              Post your first tuition so students can find you and send
              applications.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              nativeButton={false}
              className="h-10 gap-1.5 rounded-full px-4"
              render={<Link href="/dashboard/tutor/post-tuition" />}
            >
              <PlusCircle />
              Post a tuition
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}

      {tuitions && tuitions.length > 0 ? (
        <div className="flex min-w-0 flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            {tuitions.length}{" "}
            {tuitions.length === 1 ? "tuition" : "tuitions"} · {activeCount}{" "}
            active · {pendingCount} pending approval
          </p>

          {/* Desktop table */}
          <div className="hidden min-w-0 overflow-x-auto rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
            <Table className="min-w-[860px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Tuition</TableHead>
                  <TableHead className="px-4">Fee</TableHead>
                  <TableHead className="px-4">Schedule</TableHead>
                  <TableHead className="px-4">Approval</TableHead>
                  <TableHead className="px-4">Active</TableHead>
                  <TableHead className="px-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tuitions.map((tuition) => {
                  const toggling = togglingIds.includes(tuition.id);
                  return (
                    <TableRow key={tuition.id}>
                      <TableCell className="max-w-72 px-4 py-3 align-top whitespace-normal">
                        <Link
                          href={tuitionHref(tuition)}
                          className="line-clamp-2 font-medium text-foreground hover:text-primary"
                        >
                          {tuition.title}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          <Badge
                            variant="secondary"
                            className="h-5 rounded-full px-2 text-[10px] font-medium"
                          >
                            {tuition.subject}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="h-5 rounded-full px-2 text-[10px] font-medium"
                          >
                            {tuition.classLevel}
                          </Badge>
                          <Badge
                            variant="secondary"
                            className="h-5 rounded-full px-2 text-[10px] font-medium"
                          >
                            {formatMode(tuition.mode)}
                          </Badge>
                        </div>
                        {tuition.location ? (
                          <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin aria-hidden className="size-3 shrink-0" />
                            <span className="truncate">
                              {tuition.location}
                            </span>
                          </p>
                        ) : null}
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top whitespace-nowrap">
                        <span className="font-medium text-foreground">
                          {formatTaka(tuition.budget)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {" "}
                          /month
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top text-sm whitespace-normal">
                        <p className="text-foreground">
                          {scheduleLabel(tuition)}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <CalendarDays
                            aria-hidden
                            className="size-3 shrink-0"
                          />
                          {formatDate(tuition.createdAt) ?? "—"}
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top">
                        <TuitionStatusBadge
                          status={tuition.approvalStatus}
                        />
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={tuition.isActive}
                            onCheckedChange={() => void handleToggle(tuition)}
                            disabled={toggling}
                            aria-label={`${
                              tuition.isActive ? "Close" : "Reopen"
                            } ${tuition.title}`}
                          />
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                            {tuition.isActive ? "Active" : "Closed"}
                            {toggling ? (
                              <Loader2
                                aria-hidden
                                className="size-3 animate-spin text-muted-foreground"
                              />
                            ) : null}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3 text-right align-top">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-8 gap-1 rounded-full px-3 text-xs"
                            onClick={() => setEditTarget(tuition)}
                          >
                            <Pencil />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-8 gap-1 rounded-full px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(tuition)}
                          >
                            <Trash2 />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <ul className="grid min-w-0 gap-3 lg:hidden">
            {tuitions.map((tuition) => {
              const toggling = togglingIds.includes(tuition.id);
              return (
                <li
                  key={tuition.id}
                  className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
                >
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={tuitionHref(tuition)}
                        className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {tuition.title}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <Badge
                          variant="secondary"
                          className="h-5 rounded-full px-2 text-[10px] font-medium"
                        >
                          {tuition.subject}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className="h-5 rounded-full px-2 text-[10px] font-medium"
                        >
                          {tuition.classLevel}
                        </Badge>
                      </div>
                    </div>
                    <TuitionStatusBadge status={tuition.approvalStatus} />
                  </div>

                  <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-xs">
                    <div className="min-w-0">
                      <dt className="text-muted-foreground">Monthly fee</dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {formatTaka(tuition.budget)}
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          /month
                        </span>
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-muted-foreground">Schedule</dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {scheduleLabel(tuition)}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-muted-foreground">Mode</dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {formatMode(tuition.mode)}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-muted-foreground">Posted</dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {formatDate(tuition.createdAt) ?? "—"}
                      </dd>
                    </div>
                    {tuition.location ? (
                      <div className="col-span-2 min-w-0">
                        <dt className="text-muted-foreground">Location</dt>
                        <dd className="mt-0.5 flex items-center gap-1 font-medium text-foreground">
                          <MapPin aria-hidden className="size-3.5 shrink-0" />
                          <span className="truncate">{tuition.location}</span>
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={tuition.isActive}
                        onCheckedChange={() => void handleToggle(tuition)}
                        disabled={toggling}
                        aria-label={`${
                          tuition.isActive ? "Close" : "Reopen"
                        } ${tuition.title}`}
                      />
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                        {tuition.isActive ? "Active" : "Closed"}
                        {toggling ? (
                          <Loader2
                            aria-hidden
                            className="size-3.5 animate-spin text-muted-foreground"
                          />
                        ) : null}
                      </span>
                    </div>
                    <span className="truncate text-xs text-muted-foreground">
                      {tuition.isActive
                        ? "Open for applications"
                        : "Hidden from students"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9 gap-1.5 rounded-full px-3"
                      onClick={() => setEditTarget(tuition)}
                    >
                      <Pencil />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-9 gap-1.5 rounded-full px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setDeleteTarget(tuition)}
                    >
                      <Trash2 />
                      Delete
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {editTarget ? (
        <EditTuitionDialog
          key={editTarget.id}
          tuition={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={(updated) => handleSaved(updated, editTarget.id)}
        />
      ) : null}

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this tuition?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `"${deleteTarget.title}" will be permanently removed${
                    deleteTarget.approvalStatus === "approved"
                      ? " from student browse"
                      : ""
                  }. Students won't be able to find or apply to it anymore. This cannot be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep tuition</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              className="gap-1.5"
              onClick={() => void confirmDelete()}
            >
              <Trash2 />
              Delete tuition
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
