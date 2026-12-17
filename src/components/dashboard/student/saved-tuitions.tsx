"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CalendarDays,
  Clock,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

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
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api";
import { setSavedState, syncSavedIds } from "@/lib/bookmark-store";
import {
  FREE_PLAN_BOOKMARK_LIMIT,
  getStudentBookmarks,
  removeBookmark,
} from "@/lib/bookmarks";
import { formatDate } from "@/lib/format";
import { formatMode, formatTaka } from "@/lib/tuitions";
import type { Tuition } from "@/types";

const TUTOR_FALLBACK = "MentorLagbe tutor";

function tuitionHref(tuition: Tuition): string {
  return `/tuitions/${tuition.id}`;
}

function tutorNameOf(tuition: Tuition): string {
  return tuition.tutorName?.trim() || TUTOR_FALLBACK;
}

function scheduleOf(tuition: Tuition): string | null {
  const parts = [
    tuition.daysPerWeek ? `${tuition.daysPerWeek} days/week` : null,
    tuition.duration,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

/** `/dashboard/student/saved` — bookmarked tuitions with one-click remove. */
export function SavedTuitions() {
  const { user } = useAuth();
  const [items, setItems] = useState<Tuition[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getStudentBookmarks()
      .then((tuitions) => {
        if (cancelled) return;
        syncSavedIds(tuitions.map((tuition) => tuition.id));
        setItems(tuitions);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setItems(null);
        setError(getErrorMessage(reason, "We couldn't load your saved tuitions."));
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = items === null && !error;
  const isPro = user?.plan === "pro";

  function retry() {
    setItems(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function remove(tuition: Tuition) {
    if (removingId) return;

    const snapshot = items;
    setRemovingId(tuition.id);
    setItems(
      (current) => current?.filter((item) => item.id !== tuition.id) ?? current
    );
    setSavedState(tuition.id, false);

    try {
      const remaining = await removeBookmark(tuition.id);
      if (remaining) syncSavedIds(remaining);
      else setSavedState(tuition.id, false);
      toast.success("Removed from saved tuitions", {
        description: `"${tuition.title}" is no longer in your bookmarks.`,
      });
    } catch (reason) {
      setItems(snapshot);
      setSavedState(tuition.id, true);
      toast.error("Couldn't remove tuition", {
        description: getErrorMessage(reason, "Please try again in a moment."),
      });
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Student dashboard"
        title="Saved tuitions"
        description="Tuitions you bookmarked while browsing. Remove one any time, or open it to apply."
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
          aria-label="Loading saved tuitions"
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
            <EmptyTitle>Saved tuitions are unavailable</EmptyTitle>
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

      {items && items.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Bookmark />
            </EmptyMedia>
            <EmptyTitle>No saved tuitions yet</EmptyTitle>
            <EmptyDescription>
              Tap the bookmark button on any tuition card or details page and
              it will show up here for later.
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

      {items && items.length > 0 ? (
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <p>
              {items.length} saved {items.length === 1 ? "tuition" : "tuitions"}
            </p>
            {isPro ? (
              <p>Pro plan · unlimited bookmarks</p>
            ) : (
              <p>
                {items.length} of {FREE_PLAN_BOOKMARK_LIMIT} saved ·{" "}
                <Link
                  href="/pricing"
                  className="font-medium text-primary hover:underline"
                >
                  Upgrade to Pro
                </Link>{" "}
                for unlimited bookmarks.
              </p>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden min-w-0 overflow-x-auto rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
            <Table className="min-w-[860px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Tuition</TableHead>
                  <TableHead className="px-4">Tutor</TableHead>
                  <TableHead className="px-4">Fee</TableHead>
                  <TableHead className="px-4">Schedule</TableHead>
                  <TableHead className="px-4">Posted</TableHead>
                  <TableHead className="px-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((tuition) => {
                  const schedule = scheduleOf(tuition);
                  return (
                    <TableRow key={tuition.id}>
                      <TableCell className="max-w-72 px-4 py-3 align-top whitespace-normal">
                        <Link
                          href={tuitionHref(tuition)}
                          className="line-clamp-2 font-medium text-foreground hover:text-primary"
                        >
                          {tuition.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          <Badge
                            variant="secondary"
                            className="h-5 rounded-full px-2 text-[10px] font-medium"
                          >
                            {tuition.subject}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="h-5 rounded-full px-2 text-[10px] font-medium"
                          >
                            {tuition.classLevel}
                          </Badge>
                          <Badge
                            variant="outline"
                            className="h-5 rounded-full px-2 text-[10px] font-medium"
                          >
                            {formatMode(tuition.mode)}
                          </Badge>
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin aria-hidden className="size-3 shrink-0" />
                          <span className="truncate">
                            {tuition.location?.trim() || "Location flexible"}
                          </span>
                        </p>
                      </TableCell>

                      <TableCell className="max-w-56 px-4 py-3 align-top whitespace-normal">
                        <p className="truncate text-sm font-medium text-foreground">
                          {tutorNameOf(tuition)}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {tuition.tutorEmail || "Email hidden"}
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top">
                        <span className="font-medium text-foreground">
                          {formatTaka(tuition.budget)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {" "}
                          /month
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top text-sm text-muted-foreground">
                        {schedule ?? "—"}
                      </TableCell>

                      <TableCell className="px-4 py-3 align-top text-sm text-muted-foreground">
                        {formatDate(tuition.createdAt) ?? "—"}
                      </TableCell>

                      <TableCell className="px-4 py-3 text-right align-top">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            nativeButton={false}
                            className="h-8 rounded-full px-3 text-xs"
                            render={<Link href={tuitionHref(tuition)} />}
                          >
                            View
                          </Button>
                          <Button
                            variant="ghost"
                            className="h-8 gap-1 rounded-full px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => void remove(tuition)}
                            disabled={removingId === tuition.id}
                            aria-label={`Remove ${tuition.title} from saved tuitions`}
                          >
                            {removingId === tuition.id ? (
                              <Loader2 className="animate-spin" />
                            ) : (
                              <Trash2 />
                            )}
                            Remove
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
          <ul className="grid gap-3 lg:hidden">
            {items.map((tuition) => {
              const schedule = scheduleOf(tuition);
              return (
                <li
                  key={tuition.id}
                  className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={tuitionHref(tuition)}
                        className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {tuition.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <Badge
                          variant="secondary"
                          className="h-5 rounded-full px-2 text-[10px] font-medium"
                        >
                          {tuition.subject}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="h-5 rounded-full px-2 text-[10px] font-medium"
                        >
                          {tuition.classLevel}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="h-5 rounded-full px-2 text-[10px] font-medium"
                        >
                          {formatMode(tuition.mode)}
                        </Badge>
                      </div>
                    </div>
                    <span className="shrink-0 font-heading text-base font-semibold text-foreground">
                      {formatTaka(tuition.budget)}
                      <span className="text-xs font-normal text-muted-foreground">
                        {" "}
                        /mo
                      </span>
                    </span>
                  </div>

                  <div className="min-w-0 space-y-1 text-sm">
                    <p className="truncate font-medium text-foreground">
                      {tutorNameOf(tuition)}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {tuition.tutorEmail || "Email hidden"}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3 text-xs">
                    <div className="min-w-0">
                      <dt className="text-muted-foreground">Location</dt>
                      <dd className="mt-0.5 flex items-center gap-1 font-medium text-foreground">
                        <MapPin aria-hidden className="size-3.5 shrink-0" />
                        <span className="truncate">
                          {tuition.location?.trim() || "Location flexible"}
                        </span>
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-muted-foreground">Schedule</dt>
                      <dd className="mt-0.5 flex items-center gap-1 font-medium text-foreground">
                        <Clock aria-hidden className="size-3.5 shrink-0" />
                        <span className="truncate">{schedule ?? "Flexible"}</span>
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-muted-foreground">Posted</dt>
                      <dd className="mt-0.5 flex items-center gap-1 font-medium text-foreground">
                        <CalendarDays aria-hidden className="size-3.5 shrink-0" />
                        {formatDate(tuition.createdAt) ?? "—"}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      nativeButton={false}
                      className="h-9 flex-1 rounded-full px-3"
                      render={<Link href={tuitionHref(tuition)} />}
                    >
                      View tuition
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-9 gap-1.5 rounded-full px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => void remove(tuition)}
                      disabled={removingId === tuition.id}
                      aria-label={`Remove ${tuition.title} from saved tuitions`}
                    >
                      {removingId === tuition.id ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Trash2 />
                      )}
                      Remove
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
