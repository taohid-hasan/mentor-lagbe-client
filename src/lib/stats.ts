import { api } from "@/lib/api";
import type { Plan } from "@/types";

/** Shape returned by `GET /student/stats`. */
export type StudentStats = {
  totalApplied: number;
  accepted: number;
  pending: number;
  plan: Plan;
};

function asCount(value: unknown): number {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) && parsed >= 0
    ? Math.trunc(parsed)
    : 0;
}

/** Tolerant mapper: the counters always exist as numbers, even when missing. */
function normalizeStudentStats(raw: unknown): StudentStats {
  const doc = (raw ?? {}) as Record<string, unknown>;

  return {
    totalApplied: asCount(doc.totalApplied),
    accepted: asCount(doc.accepted),
    pending: asCount(doc.pending),
    plan: doc.plan === "pro" ? "pro" : "free",
  };
}

/** Application counters + current plan for the signed-in student. */
export async function getStudentStats(): Promise<StudentStats> {
  const payload = await api.get<unknown>("/student/stats");
  const record = (payload ?? {}) as { stats?: unknown };

  return normalizeStudentStats(record.stats ?? payload);
}
