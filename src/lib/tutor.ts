import { api, isApiError } from "@/lib/api";
import { normalizeTuition } from "@/lib/tuitions";
import type { Tuition, TuitionInput } from "@/types";

/** Tuition posts a tutor on the Free plan can create (mirrors the server). */
export const FREE_PLAN_TUITION_LIMIT = 2;

function extractItems(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const record = payload as { items?: unknown; tuitions?: unknown };
    if (Array.isArray(record.items)) return record.items;
    if (Array.isArray(record.tuitions)) return record.tuitions;
  }
  return [];
}

/** `GET /tutor/tuitions` — every tuition posted by the signed-in tutor. */
export async function getTutorTuitions(): Promise<Tuition[]> {
  const payload = await api.get<unknown>("/tutor/tuitions");

  return extractItems(payload)
    .map(normalizeTuition)
    .filter((tuition) => Boolean(tuition.id));
}

/**
 * `POST /tutor/tuitions` — creates a tuition in `pending` approval state.
 * The server answers `403` once a Free-plan tutor hits the 2-post limit.
 */
export async function createTuition(input: TuitionInput): Promise<Tuition> {
  const payload = await api.post<{ item?: unknown }>("/tutor/tuitions", {
    body: input,
  });

  return normalizeTuition(payload?.item ?? payload);
}

/** `true` when the API rejected a post because the plan's limit was reached. */
export function isPlanLimitError(error: unknown): boolean {
  if (!isApiError(error)) return false;
  if (error.status === 402) return true;
  return error.status === 403 && /free plan|limit|upgrade/i.test(error.message);
}
