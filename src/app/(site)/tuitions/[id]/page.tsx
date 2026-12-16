import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Clock,
  MapPin,
  ServerCrash,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";

import { Container } from "@/components/shared/container";
import { RefreshButton } from "@/components/shared/refresh-button";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { TuitionApplyPanel } from "@/components/tuition/tuition-apply-panel";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api";
import { formatDate, initialsOf } from "@/lib/format";
import { formatMode, formatTaka, getTuitionById } from "@/lib/tuitions";
import { cn } from "@/lib/utils";
import type { Review, Tuition } from "@/types";

/*
 * `notFound()` runs after the PPR shell has streamed, so missing tuitions answer
 * 200 + the not-found UI (Next adds `noindex`; see the `notFound` docs). The
 * `loading` state below keeps the shell useful while the lookup resolves.
 */

export const metadata: Metadata = {
  title: "Tuition Details",
  description:
    "Full tuition details — budget, schedule, location, description and student reviews — then apply in one click.",
};

type PageProps = { params: Promise<{ id: string }> };

function Stars({ rating, className }: { rating: number; className?: string }) {
  const rounded = Math.round(rating);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400",
        className
      )}
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden
          className={cn("size-3.5", index < rounded ? "fill-current" : "opacity-30")}
        />
      ))}
    </span>
  );
}

function Fact({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Clock }) {
  return (
    <div className="flex items-start gap-2.5 bg-card p-4">
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0">
        <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 truncate text-sm font-medium text-foreground">{value}</dd>
      </div>
    </div>
  );
}

function ReviewsSection({ reviews }: { reviews: Review[] }) {
  return (
    <section aria-labelledby="reviews-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2
          id="reviews-heading"
          className="font-heading text-xl font-semibold text-foreground"
        >
          Reviews{" "}
          <span className="text-sm font-normal text-muted-foreground">
            ({reviews.length})
          </span>
        </h2>
      </div>

      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
          No reviews yet. Accepted students can rate the tuition after classes
          start.
        </p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review, index) => (
            <li
              key={review.id ?? `${review.studentEmail}-${index}`}
              className="rounded-xl border border-border/70 bg-card p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary"
                >
                  {initialsOf(review.studentName || review.studentEmail)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {review.studentName || "Verified student"}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <Stars rating={review.rating} />
                    {formatDate(review.createdAt) ? (
                      <span className="text-[11px] text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {review.feedback ? (
                <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">
                  {review.feedback}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function TuitionDetailsSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex flex-col gap-6">
        <Skeleton className="aspect-16/9 w-full rounded-2xl sm:aspect-21/9" />
        <div className="space-y-3">
          <Skeleton className="h-5 w-40 rounded-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-36 w-full rounded-2xl" />
      </div>
    </div>
  );
}

function DetailError({ message }: { message: string }) {
  return (
    <Empty className="border border-dashed border-border bg-card py-14">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-11 rounded-full">
          <ServerCrash aria-hidden />
        </EmptyMedia>
        <EmptyTitle className="text-base">This tuition couldn&apos;t load</EmptyTitle>
        <EmptyDescription>{message}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="max-w-none flex-row justify-center gap-2">
        <RefreshButton />
        <Link href="/tuitions" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Back to all tuitions
        </Link>
      </EmptyContent>
    </Empty>
  );
}

async function TuitionDetails({ params }: PageProps) {
  const { id } = await params;

  let tuition: Tuition | null = null;
  let errorMessage: string | null = null;

  try {
    tuition = await getTuitionById(id);
  } catch (error) {
    errorMessage = getErrorMessage(error, "We couldn't load this tuition right now.");
  }

  if (errorMessage) return <DetailError message={errorMessage} />;
  if (!tuition) notFound();

  const tuitionDoc = tuition as Tuition;
  const price = formatTaka(tuitionDoc.budget);
  const tutorName = tuitionDoc.tutorName?.trim() || "MentorLagbe tutor";
  const reviews = tuitionDoc.reviews ?? [];
  const rating = tuitionDoc.averageRating;
  const postedOn = formatDate(tuitionDoc.createdAt);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-8">
        <div className="relative aspect-16/9 overflow-hidden rounded-2xl border border-border/70 bg-muted sm:aspect-21/9">
          {tuitionDoc.banner ? (
            <Image
              src={tuitionDoc.banner}
              alt=""
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 780px"
              className="object-cover"
            />
          ) : (
            <div
              aria-hidden
              className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary/15 via-accent/25 to-transparent"
            >
              <span className="font-heading text-4xl font-bold tracking-tight text-primary/70 uppercase">
                {tuitionDoc.subject.slice(0, 2)}
              </span>
              <BookOpen className="absolute right-6 bottom-6 size-8 text-primary/40" />
            </div>
          )}
        </div>

        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              {tuitionDoc.subject}
            </span>
            <span className="inline-flex items-center rounded-full border border-border/70 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {tuitionDoc.classLevel}
            </span>
            <span className="inline-flex items-center rounded-full border border-border/70 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {formatMode(tuitionDoc.mode)}
            </span>
          </div>

          <h1 className="font-heading text-2xl leading-tight font-bold tracking-tight text-balance text-foreground sm:text-3xl">
            {tuitionDoc.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden className="size-4" />
              {tuitionDoc.location?.trim() || "Location flexible"}
            </span>
            {postedOn ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays aria-hidden className="size-4" />
                Posted {postedOn}
              </span>
            ) : null}
            {rating ? (
              <span className="inline-flex items-center gap-1.5">
                <Stars rating={rating} />
                <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
                <span>({reviews.length})</span>
              </span>
            ) : null}
          </div>
        </header>

        <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border/70 bg-border sm:grid-cols-2 lg:grid-cols-3">
          <Fact label="Monthly fee" value={`${price} / month`} icon={BadgeCheck} />
          <Fact
            label="Days per week"
            value={tuitionDoc.daysPerWeek ? `${tuitionDoc.daysPerWeek} days` : "Flexible"}
            icon={Clock}
          />
          <Fact
            label="Duration"
            value={tuitionDoc.duration?.trim() || "Ongoing"}
            icon={CalendarDays}
          />
          <Fact
            label="Students needed"
            value={String(tuitionDoc.studentsNeeded ?? 1)}
            icon={Users}
          />
          <Fact label="Mode" value={formatMode(tuitionDoc.mode)} icon={MapPin} />
          <Fact
            label="Location"
            value={tuitionDoc.location?.trim() || "Flexible"}
            icon={MapPin}
          />
        </dl>

        <section aria-labelledby="about-heading" className="space-y-3">
          <h2
            id="about-heading"
            className="font-heading text-xl font-semibold text-foreground"
          >
            About this tuition
          </h2>
          <p className="text-sm leading-relaxed whitespace-pre-line text-pretty text-muted-foreground">
            {tuitionDoc.description?.trim() ||
              "The tutor hasn't added a description for this tuition yet. Apply and ask for the details directly."}
          </p>
        </section>

        <ReviewsSection reviews={reviews} />
      </div>

      <aside className="flex h-fit flex-col gap-4 lg:sticky lg:top-24">
        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Monthly fee
          </p>
          <p className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground">
            {price}
            {price.startsWith("৳") ? (
              <span className="text-sm font-normal text-muted-foreground"> /month</span>
            ) : null}
          </p>

          <dl className="mt-4 space-y-2 border-t border-border/60 pt-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Mode</dt>
              <dd className="font-medium text-foreground">{formatMode(tuitionDoc.mode)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Days / week</dt>
              <dd className="font-medium text-foreground">
                {tuitionDoc.daysPerWeek ?? "Flexible"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Students needed</dt>
              <dd className="font-medium text-foreground">
                {tuitionDoc.studentsNeeded ?? 1}
              </dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-border/60 pt-4">
            <TuitionApplyPanel
              tuitionId={tuitionDoc.id}
              tuitionTitle={tuitionDoc.title}
            />
          </div>

          <p className="mt-4 flex items-start gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck aria-hidden className="mt-0.5 size-3.5 shrink-0 text-primary" />
            Approved listing · no payment is taken when you apply
          </p>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            Tutor
          </p>

          <div className="mt-3 flex items-center gap-3">
            <span className="relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {tuitionDoc.tutorImage ? (
                <Image
                  src={tuitionDoc.tutorImage}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              ) : (
                initialsOf(tutorName)
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-semibold text-foreground">
                {tutorName}
              </p>
              {tuitionDoc.tutorPlan === "pro" ? (
                <VerifiedBadge
                  label="Verified Pro tutor"
                  className="mt-1 h-auto px-2 py-0.5 text-[10px] tracking-normal normal-case"
                />
              ) : (
                <p className="text-xs text-muted-foreground">Tutor on MentorLagbe</p>
              )}
            </div>
          </div>

          {rating ? (
            <div className="mt-4 flex items-center gap-2 text-sm">
              <Stars rating={rating} />
              <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">
                ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
              </span>
            </div>
          ) : null}

          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Every listing is reviewed by the MentorLagbe team before it goes live.
            Contact details are shared once an application is accepted.
          </p>
        </div>
      </aside>
    </div>
  );
}

export default function TuitionDetailsPage({ params }: PageProps) {
  return (
    <Container className="flex flex-col gap-6 py-8 sm:py-10">
      <Link
        href="/tuitions"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All tuitions
      </Link>

      <Suspense fallback={<TuitionDetailsSkeleton />}>
        <TuitionDetails params={params} />
      </Suspense>
    </Container>
  );
}
