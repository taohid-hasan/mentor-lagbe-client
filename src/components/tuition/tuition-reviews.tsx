"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Pencil, Send, Star } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api";
import { getStudentApplications } from "@/lib/applications";
import { formatDate, initialsOf } from "@/lib/format";
import {
  submitReview,
  type ReviewSummary,
} from "@/lib/reviews";
import {
  reviewSchema,
  type ReviewValues,
} from "@/lib/validations/review";
import { cn } from "@/lib/utils";
import type { Review } from "@/types";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

function Stars({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) {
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
          className={cn(
            "size-3.5",
            index < rounded ? "fill-current" : "opacity-30"
          )}
        />
      ))}
    </span>
  );
}

type ReviewFormProps = {
  tuitionId: string;
  hasExisting: boolean;
  initialRating: number;
  initialFeedback: string;
  onSaved: (result: ReviewSummary) => void;
};

function ReviewForm({
  tuitionId,
  hasExisting,
  initialRating,
  initialFeedback,
  onSaved,
}: ReviewFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: initialRating,
      feedback: initialFeedback,
    },
    mode: "onTouched",
  });

  const rating = useWatch({ control, name: "rating" }) ?? 0;
  const feedback = useWatch({ control, name: "feedback" }) ?? "";
  const feedbackId = `review-feedback-${tuitionId}`;
  const ratingLabelId = `review-rating-label-${tuitionId}`;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result = await submitReview(tuitionId, {
        rating: values.rating,
        feedback: values.feedback.trim(),
      });
      const isUpdate = hasExisting || result.updated;

      if (isUpdate) {
        toast.success("Review updated", {
          description: "Your changes are now visible on this tuition.",
        });
      } else {
        toast.success("Review submitted", {
          description: "Thanks! Your review is now visible to other students.",
        });
      }

      onSaved(result);
    } catch (error) {
      const message = getErrorMessage(
        error,
        hasExisting
          ? "Couldn't update your review."
          : "Couldn't submit your review."
      );
      setError("root", { message });
      toast.error(
        hasExisting ? "Couldn't update review" : "Couldn't submit review",
        { description: message }
      );
    }
  });

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-base font-semibold text-foreground">
            {hasExisting ? "Update your review" : "Write a review"}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {hasExisting
              ? "Change your rating or feedback and save it again."
              : "You were accepted to this tuition — share your experience to help other students."}
          </p>
        </div>
        {hasExisting ? (
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
            Reviewed
          </span>
        ) : null}
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
        <FieldGroup className="gap-4">
          <Field data-invalid={Boolean(errors.rating)}>
            <FieldLabel id={ratingLabelId}>Your rating</FieldLabel>
            <div
              role="group"
              aria-labelledby={ratingLabelId}
              className="flex flex-wrap items-center gap-2"
            >
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    aria-pressed={rating === value}
                    disabled={isSubmitting}
                    onClick={() =>
                      setValue("rating", value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                    className={cn(
                      "rounded-md p-1 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60",
                      value <= rating
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400"
                    )}
                  >
                    <Star
                      aria-hidden
                      className={cn(
                        "size-7",
                        value <= rating ? "fill-current" : "opacity-40"
                      )}
                    />
                  </button>
                ))}
              </div>
              <span
                aria-live="polite"
                className="text-xs font-medium text-muted-foreground"
              >
                {rating > 0
                  ? `${rating} / 5 · ${RATING_LABELS[rating]}`
                  : "Select 1 to 5 stars"}
              </span>
            </div>
            <FieldError errors={[errors.rating]} />
          </Field>

          <Field data-invalid={Boolean(errors.feedback)}>
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor={feedbackId}>Your feedback</FieldLabel>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {feedback.length}/1000
              </span>
            </div>
            <Textarea
              id={feedbackId}
              rows={4}
              maxLength={1000}
              placeholder="What was it like learning through this tuition? Share the teaching quality, schedule or results."
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.feedback)}
              {...register("feedback")}
            />
            <FieldError errors={[errors.feedback]} />
          </Field>

          <FieldError errors={[errors.root]} />
        </FieldGroup>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full sm:w-auto"
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" />
            ) : hasExisting ? (
              <Pencil />
            ) : (
              <Send />
            )}
            {isSubmitting
              ? hasExisting
                ? "Updating…"
                : "Submitting…"
              : hasExisting
                ? "Update review"
                : "Submit review"}
          </Button>
        </div>
      </form>
    </div>
  );
}

type TuitionReviewsProps = {
  tuitionId: string;
  initialReviews: Review[];
  initialAverageRating?: number;
  initialReviewCount?: number;
};

/**
 * Tuition reviews list + accepted-student review form.
 *
 * Only students with an `accepted` application for this tuition see the form.
 * Submitting creates or updates their single review (the API upserts), refreshes
 * the list/aggregate locally and calls `router.refresh()` so the server-rendered
 * rating in the page header/sidebar updates too.
 */
export function TuitionReviews({
  tuitionId,
  initialReviews,
  initialAverageRating,
  initialReviewCount,
}: TuitionReviewsProps) {
  const { user, role } = useAuth();
  const router = useRouter();

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [averageRating, setAverageRating] = useState<number>(
    initialAverageRating ??
      (initialReviews.length
        ? initialReviews.reduce((sum, item) => sum + item.rating, 0) /
          initialReviews.length
        : 0)
  );
  const [reviewCount, setReviewCount] = useState<number>(
    initialReviewCount ?? initialReviews.length
  );

  // Academic eligibility: accepted application for this specific tuition.
  const eligibilityKey =
    role === "student" && user?.email
      ? `${user.email}:${tuitionId}`
      : null;
  const [eligibility, setEligibility] = useState<{
    key: string;
    accepted: boolean;
  } | null>(null);

  useEffect(() => {
    if (!eligibilityKey) return;

    let cancelled = false;

    getStudentApplications()
      .then((applications) => {
        if (cancelled) return;
        const accepted = applications.some(
          (application) =>
            application.tuitionId === tuitionId &&
            application.status === "accepted"
        );
        setEligibility({ key: eligibilityKey, accepted });
      })
      .catch(() => {
        if (!cancelled) {
          setEligibility({ key: eligibilityKey, accepted: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [eligibilityKey, tuitionId]);

  const canReview = Boolean(
    eligibilityKey &&
      eligibility?.key === eligibilityKey &&
      eligibility.accepted
  );

  const myEmail = user?.email?.toLowerCase() ?? "";
  const myReview = myEmail
    ? reviews.find(
        (review) => review.studentEmail.toLowerCase() === myEmail
      )
    : undefined;

  function handleSaved(result: ReviewSummary) {
    const nextReviews =
      result.reviews.length > 0
        ? result.reviews
        : result.review
          ? [result.review]
          : [];
    setReviews(nextReviews);
    setAverageRating(result.averageRating);
    setReviewCount(result.reviewCount || nextReviews.length);
    router.refresh();
  }

  return (
    <section aria-labelledby="reviews-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          id="reviews-heading"
          className="font-heading text-xl font-semibold text-foreground"
        >
          Reviews{" "}
          <span className="text-sm font-normal text-muted-foreground">
            ({reviewCount})
          </span>
        </h2>

        {reviewCount > 0 ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1.5 shadow-sm">
            <Stars rating={averageRating} />
            <span className="text-sm font-semibold text-foreground">
              {averageRating.toFixed(1)}
            </span>
            <span className="text-xs text-muted-foreground">
              out of 5 · {reviewCount}{" "}
              {reviewCount === 1 ? "review" : "reviews"}
            </span>
          </div>
        ) : null}
      </div>

      {canReview && user ? (
        <ReviewForm
          key={`${user.email}:${myReview?.id ?? myReview?.updatedAt ?? "new"}`}
          tuitionId={tuitionId}
          hasExisting={Boolean(myReview)}
          initialRating={myReview?.rating ?? 0}
          initialFeedback={myReview?.feedback ?? ""}
          onSaved={handleSaved}
        />
      ) : null}

      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
          No reviews yet. Accepted students can rate the tuition after classes
          start.
        </p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review, index) => {
            const isOwn =
              Boolean(myEmail) &&
              review.studentEmail.toLowerCase() === myEmail;
            const dateLabel = formatDate(
              review.updatedAt ?? review.createdAt
            );

            return (
              <li
                key={review.id ?? `${review.studentEmail}-${index}`}
                className="rounded-xl border border-border/70 bg-card p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="size-10 shrink-0" aria-hidden>
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {initialsOf(
                        review.studentName || review.studentEmail || "Student"
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-medium text-foreground">
                        {review.studentName || "Verified student"}
                      </p>
                      {isOwn ? (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
                          Your review
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <Stars rating={review.rating} />
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {review.rating}/5
                      </span>
                      {dateLabel ? (
                        <span className="text-[11px] text-muted-foreground">
                          {dateLabel}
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
            );
          })}
        </ul>
      )}
    </section>
  );
}
