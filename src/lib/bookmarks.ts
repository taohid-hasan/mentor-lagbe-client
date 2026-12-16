import { api, isApiError } from "@/lib/api";
import { normalizeTuition } from "@/lib/tuitions";
import type { Tuition } from "@/types";

/** Server-enforced cap for students on the free plan. */
export const FREE_PLAN_BOOKMARK_LIMIT = 5;

function extractItems(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const record = payload as { items?: unknown; bookmarks?: unknown };
    if (Array.isArray(record.items)) return record.items;
    if (Array.isArray(record.bookmarks)) return record.bookmarks;
  }
  return [];
}

function extractBookmarkIds(payload: unknown): string[] | null {
  if (!payload || typeof payload !== "object") return null;

  const record = payload as { bookmarks?: unknown };
  if (!Array.isArray(record.bookmarks)) return null;

  return record.bookmarks.filter(
    (id): id is string => typeof id === "string" && id.length > 0
  );
}

/**
 * `GET /student/bookmarks` — approved, active tuitions the student saved,
 * newest bookmark first. Removed listings are filtered out by the server.
 */
export async function getStudentBookmarks(): Promise<Tuition[]> {
  const payload = await api.get<unknown>("/student/bookmarks");

  return extractItems(payload)
    .map(normalizeTuition)
    .filter((tuition) => Boolean(tuition.id));
}

/**
 * `POST /student/bookmarks/:tuitionId` — `409` when it is already saved and
 * `403` when a free student is at the 5-tuition cap. Returns the server's
 * authoritative bookmark id list when present.
 */
export async function addBookmark(tuitionId: string): Promise<string[] | null> {
  const payload = await api.post<unknown>(
    `/student/bookmarks/${encodeURIComponent(tuitionId)}`
  );

  return extractBookmarkIds(payload);
}

/** `DELETE /student/bookmarks/:tuitionId` — idempotent on the server. */
export async function removeBookmark(
  tuitionId: string
): Promise<string[] | null> {
  const payload = await api.delete<unknown>(
    `/student/bookmarks/${encodeURIComponent(tuitionId)}`
  );

  return extractBookmarkIds(payload);
}

/** `403` from `POST /student/bookmarks/:id` when the free plan cap is reached. */
export function isBookmarkLimitError(error: unknown): boolean {
  if (!isApiError(error) || error.status !== 403) return false;

  const message = error.message.toLowerCase();
  return (
    message.includes("bookmark") &&
    (message.includes("free plan") ||
      message.includes("limit") ||
      message.includes("upgrade"))
  );
}
