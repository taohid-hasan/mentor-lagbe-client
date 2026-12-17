import { api } from "@/lib/api";
import { normalizeTuition } from "@/lib/tuitions";
import type { Review, ReviewInput } from "@/types";

/** Review data returned by the public + student review endpoints. */
export type ReviewSummary = {
  reviews: Review[];
  averageRating: number;
  reviewCount: number;
  review?: Review;
  updated: boolean;
};

function normalizeReviews(value: unknown): Review[] {
  // Reuse the same tolerant normaliser as `/tuitions/:id` by wrapping the
  // array in a tuition-shaped payload.
  const normalized = normalizeTuition({ reviews: value });
  return normalized.reviews ?? [];
}

function asNumber(value: unknown): number | undefined {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : undefined;
}

function averageOf(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
}

function normalizeSummary(payload: unknown): ReviewSummary {
  const record = (payload ?? {}) as Record<string, unknown>;
  const reviews = normalizeReviews(record.reviews);
  const reviewRaw = record.review;
  const review = reviewRaw ? normalizeReviews([reviewRaw])[0] : undefined;
  const averageRating = asNumber(record.averageRating) ?? averageOf(reviews);
  const reviewCount = asNumber(record.reviewCount) ?? reviews.length;

  return {
    reviews,
    averageRating,
    reviewCount,
    review,
    updated: false,
  };
}

/** `GET /tuitions/:id/reviews` — public reviews list + aggregate rating. */
export async function getTuitionReviews(
  tuitionId: string
): Promise<ReviewSummary> {
  const payload = await api.get<unknown>(
    `/tuitions/${encodeURIComponent(tuitionId)}/reviews`,
    { auth: false }
  );

  return normalizeSummary(payload);
}

/**
 * `POST /student/tuitions/:id/reviews` — creates or updates the signed-in
 * student's review. The server answers 201 for a new review and 200 when an
 * existing one was updated; the message tells us which happened.
 */
export async function submitReview(
  tuitionId: string,
  input: ReviewInput
): Promise<ReviewSummary> {
  const payload = await api.post<unknown>(
    `/student/tuitions/${encodeURIComponent(tuitionId)}/reviews`,
    { body: input }
  );

  const summary = normalizeSummary(payload);
  const message =
    payload && typeof payload === "object" && "message" in payload
      ? String((payload as { message?: unknown }).message ?? "")
      : "";

  summary.updated = /updated/i.test(message);

  return summary;
}
