import { api, isApiError } from "@/lib/api";
import type { Paginated, Review, Tuition, TuitionFilters, TuitionMode, TuitionStatus } from "@/types";

/**
 * Tuition API helpers: request shapes, tolerant normalisation and display
 * formatting. The server may omit optional fields or use `salary` instead of
 * `budget`, so everything the UI renders is normalised here exactly once.
 */

const MODES: TuitionMode[] = ["online", "offline", "both", "hybrid", "home"];

const MODE_LABELS: Record<string, string> = {
  online: "Online",
  offline: "Offline",
  both: "Hybrid",
  hybrid: "Hybrid",
  home: "Home visit",
  "home-visit": "Home visit",
};

export function formatMode(mode?: string | null): string {
  if (!mode) return "Flexible";
  return MODE_LABELS[mode.toLowerCase()] ?? mode.charAt(0).toUpperCase() + mode.slice(1);
}

/** `12345` → `৳12,345`. Returns `Negotiable` when no amount is set. */
export function formatTaka(amount?: number | string | null): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  if (value === undefined || value === null || Number.isNaN(value)) {
    return "Negotiable";
  }

  return `৳${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value)}`;
}

function toNumber(value: unknown): number | undefined {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : undefined;
}

function toStringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function normalizeReviews(value: unknown): Review[] {
  if (!Array.isArray(value)) return [];

  const reviews: Review[] = [];

  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const review = item as Record<string, unknown>;
    const rating = toNumber(review.rating);
    if (!rating) continue;

    reviews.push({
      id: toStringValue(review.id) ?? toStringValue(review._id),
      studentEmail: toStringValue(review.studentEmail) ?? "",
      studentName: toStringValue(review.studentName),
      rating,
      feedback: toStringValue(review.feedback),
      createdAt: toStringValue(review.createdAt),
      updatedAt: toStringValue(review.updatedAt),
    });
  }

  return reviews;
}

/** Maps an API document to the client `Tuition` shape (never throws). */
export function normalizeTuition(raw: unknown): Tuition {
  const doc = (raw ?? {}) as Record<string, unknown>;
  const reviews = normalizeReviews(doc.reviews);
  const averageRating =
    toNumber(doc.averageRating) ??
    (reviews.length
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : undefined);
  const reviewCount = toNumber(doc.reviewCount) ?? reviews.length;

  const mode = (toStringValue(doc.mode) ?? "offline").toLowerCase();
  const approvalStatus = (toStringValue(doc.approvalStatus) ??
    toStringValue(doc.status) ??
    "approved") as TuitionStatus;

  return {
    id: toStringValue(doc.id) ?? toStringValue(doc._id) ?? "",
    _id: toStringValue(doc._id) ?? toStringValue(doc.id) ?? "",
    title: toStringValue(doc.title) ?? "Untitled tuition",
    subject: toStringValue(doc.subject) ?? "General",
    classLevel: toStringValue(doc.classLevel) ?? "Any class",
    mode: (MODES.includes(mode as TuitionMode) ? mode : "offline") as TuitionMode,
    budget: toNumber(doc.budget) ?? toNumber(doc.monthlyFee) ?? toNumber(doc.salary) ?? 0,
    description: toStringValue(doc.description) ?? "",
    location: toStringValue(doc.location),
    daysPerWeek: toNumber(doc.daysPerWeek),
    duration: toStringValue(doc.duration),
    studentsNeeded: toNumber(doc.studentsNeeded),
    banner: toStringValue(doc.banner) ?? toStringValue(doc.bannerImage),
    approvalStatus,
    isActive: doc.isActive !== false,
    tutorEmail: toStringValue(doc.tutorEmail),
    tutorName: toStringValue(doc.tutorName),
    tutorImage: toStringValue(doc.tutorImage) ?? null,
    tutorPlan:
      doc.tutorPlan === "pro" || doc.tutorIsPro === true || doc.tutorIsPro === "true"
        ? "pro"
        : "free",
    reviews,
    averageRating,
    reviewCount,
    createdAt: toStringValue(doc.createdAt),
    updatedAt: toStringValue(doc.updatedAt),
  };
}

function extractItems(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const record = payload as { items?: unknown; tuitions?: unknown };
    if (Array.isArray(record.items)) return record.items;
    if (Array.isArray(record.tuitions)) return record.tuitions;
  }
  return [];
}

/** `GET /tuitions/latest` — newest approved tuitions (public, no auth). */
export async function getLatestTuitions(limit = 6): Promise<Tuition[]> {
  const payload = await api.get<unknown>("/tuitions/latest", { auth: false });

  return extractItems(payload)
    .map(normalizeTuition)
    .filter((tuition) => Boolean(tuition.id))
    .slice(0, limit);
}

export type TuitionListResult = Paginated<Tuition>;

/**
 * `GET /tuitions/:id` — a single approved, active tuition.
 * `null` when the id is malformed or the tuition is missing/unpublished, so the
 * page can render `notFound()`.
 */
export async function getTuitionById(id: string): Promise<Tuition | null> {
  try {
    const payload = await api.get<{ item?: unknown }>(
      `/tuitions/${encodeURIComponent(id)}`,
      { auth: false }
    );

    const raw = payload?.item ?? payload;
    if (!raw) return null;

    const tuition = normalizeTuition(raw);
    return tuition.id ? tuition : null;
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 400)) {
      return null;
    }
    throw error;
  }
}

/** `GET /tuitions` — filtered + paginated list (public, used by C11). */
export async function getTuitions(params: {
  search?: string;
  subject?: string;
  classLevel?: string;
  mode?: string;
  page?: number;
  limit?: number;
}): Promise<TuitionListResult> {
  const payload = await api.get<Record<string, unknown>>("/tuitions", {
    auth: false,
    params: {
      search: params.search,
      subject: params.subject,
      classLevel: params.classLevel,
      mode: params.mode,
      page: params.page ?? 1,
      limit: params.limit ?? 9,
    },
  });

  const items = extractItems(payload).map(normalizeTuition);
  const total = toNumber(payload?.total) ?? items.length;
  const page = toNumber(payload?.page) ?? 1;
  const pages = toNumber(payload?.pages) ?? Math.max(1, Math.ceil(total / (params.limit ?? 9)));

  return { items, total, page, pages };
}

/**
 * Subjects/class levels offered by the browse-page dropdowns.
 * Used only when the API has no approved tuitions yet, so the filters don't
 * render as an empty select on a fresh database.
 */
export const FALLBACK_SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "IELTS",
  "Programming",
  "Bangla",
];

export const FALLBACK_CLASS_LEVELS = [
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "SSC",
  "HSC",
  "A-Level",
  "Admission",
  "IELTS",
];

function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return Array.from(
    new Set(
      value
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));
}

/** `GET /tuitions/filters` — distinct approved subjects + class levels. */
export async function getTuitionFilters(): Promise<TuitionFilters> {
  const payload = await api.get<Record<string, unknown>>("/tuitions/filters", {
    auth: false,
  });

  return {
    subjects: toStringList(payload?.subjects),
    classLevels: toStringList(payload?.classLevels),
  };
}
