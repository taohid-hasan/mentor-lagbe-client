import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock, MapPin, Star } from "lucide-react";

import { VerifiedBadge } from "@/components/shared/verified-badge";
import { BookmarkButton } from "@/components/tuition/bookmark-button";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { initialsOf } from "@/lib/format";
import { formatMode, formatTaka } from "@/lib/tuitions";
import { cn } from "@/lib/utils";
import type { Tuition } from "@/types";

type TuitionCardProps = {
  tuition: Tuition;
  className?: string;
};

/**
 * Card used for every tuition listing (home, browse, dashboard).
 * Always fills its grid cell (`h-full` + flex column) so rows stay equal height
 * whether the title wraps to one or two lines.
 */
export function TuitionCard({ tuition, className }: TuitionCardProps) {
  const price = formatTaka(tuition.budget);
  const tutorName = tuition.tutorName?.trim() || "MentorLagbe tutor";
  const needs = tuition.studentsNeeded ?? 1;
  const reviewCount = tuition.reviewCount ?? tuition.reviews?.length ?? 0;
  const rating = tuition.averageRating ?? 0;
  const schedule = [
    tuition.daysPerWeek ? `${tuition.daysPerWeek} days/week` : null,
    tuition.duration,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-within:shadow-lg",
        className
      )}
    >
      <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
        {tuition.banner ? (
          <Image
            src={tuition.banner}
            alt={`Banner for ${tuition.title}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden
            className="relative flex h-full w-full items-center justify-center bg-linear-to-br from-primary/15 via-accent/25 to-transparent"
          >
            <span className="font-heading text-3xl font-bold tracking-tight text-primary/70 uppercase">
              {tuition.subject.slice(0, 2)}
            </span>
            <BookOpen className="absolute right-4 bottom-4 size-6 text-primary/40" />
          </div>
        )}

        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-background/95 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-sm backdrop-blur-sm">
          {formatMode(tuition.mode)}
        </span>

        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-background/95 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-sm backdrop-blur-sm">
          <BookOpen aria-hidden className="size-3" />
          {needs} {needs === 1 ? "student" : "students"}
        </span>

        <BookmarkButton
          tuitionId={tuition.id}
          tuitionTitle={tuition.title}
          className="absolute right-3 bottom-3"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
            {tuition.subject}
          </span>
          <span className="inline-flex items-center rounded-full border border-border/70 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            {tuition.classLevel}
          </span>
        </div>

        <h3 className="line-clamp-2 min-h-[2.75rem] font-heading text-base leading-snug font-semibold text-balance text-foreground">
          {tuition.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{tuition.location?.trim() || "Location flexible"}</span>
          </span>
          {schedule ? (
            <span className="inline-flex items-center gap-1">
              <Clock aria-hidden className="size-3.5 shrink-0" />
              {schedule}
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/60 pt-3.5">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[9px] font-semibold text-primary">
                {initialsOf(tutorName)}
              </span>
              <span className="truncate">{tutorName}</span>
              {tuition.tutorPlan === "pro" ? (
                <VerifiedBadge className="h-4 shrink-0 px-1.5 text-[9px]" />
              ) : null}
              {rating > 0 ? (
                <span
                  className="inline-flex shrink-0 items-center gap-0.5 font-medium text-amber-700 dark:text-amber-400"
                  aria-label={`Rated ${rating.toFixed(1)} out of 5 stars${
                    reviewCount > 0
                      ? ` from ${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`
                      : ""
                  }`}
                  title={`${rating.toFixed(1)} average rating${
                    reviewCount > 0 ? ` · ${reviewCount} reviews` : ""
                  }`}
                >
                  <Star aria-hidden className="size-3 fill-current" />
                  {rating.toFixed(1)}
                  {reviewCount > 0 ? (
                    <span className="font-normal">({reviewCount})</span>
                  ) : null}
                </span>
              ) : null}
            </p>
            <p className="mt-1 font-heading text-lg font-semibold text-foreground">
              {price}
              {price.startsWith("৳") ? (
                <span className="text-xs font-normal text-muted-foreground"> /month</span>
              ) : null}
            </p>
          </div>

          <Link
            href={`/tuitions/${tuition.id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "shrink-0 rounded-full px-3.5"
            )}
          >
            View details
            <span className="sr-only"> for {tuition.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Matching placeholder so the grid keeps its height while the API resolves. */
export function TuitionCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm",
        className
      )}
    >
      <Skeleton className="aspect-16/10 w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex gap-1.5">
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="h-4 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/60 pt-3.5">
          <div className="w-full space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-5 w-20" />
          </div>
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}
