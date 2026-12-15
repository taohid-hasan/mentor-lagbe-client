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

/** Shape returned by `GET /tutor/stats`. */
export type TutorStats = {
  totalTuitions: number;
  activeApproved: number;
  totalApplicants: number;
  plan: Plan;
};

function normalizeTutorStats(raw: unknown): TutorStats {
  const doc = (raw ?? {}) as Record<string, unknown>;

  return {
    totalTuitions: asCount(doc.totalTuitions),
    activeApproved: asCount(doc.activeApproved),
    totalApplicants: asCount(doc.totalApplicants),
    plan: doc.plan === "pro" ? "pro" : "free",
  };
}

/** Tuition + applicant counters and plan for the signed-in tutor. */
export async function getTutorStats(): Promise<TutorStats> {
  const payload = await api.get<unknown>("/tutor/stats");
  const record = (payload ?? {}) as { stats?: unknown };

  return normalizeTutorStats(record.stats ?? payload);
}

/** Shape returned by `GET /admin/stats`. */
export type AdminStats = {
  totalUsers: number;
  totalTutors: number;
  pendingTuitions: number;
  approvedTuitions: number;
  /** Total paid revenue in USD (server stores Stripe amounts as dollars). */
  totalRevenue: number;
};

function asMoney(value: unknown): number {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) && parsed >= 0
    ? parsed
    : 0;
}

function normalizeAdminStats(raw: unknown): AdminStats {
  const doc = (raw ?? {}) as Record<string, unknown>;

  return {
    totalUsers: asCount(doc.totalUsers),
    totalTutors: asCount(doc.totalTutors),
    pendingTuitions: asCount(doc.pendingTuitions),
    approvedTuitions: asCount(doc.approvedTuitions),
    totalRevenue: asMoney(doc.totalRevenue),
  };
}

/** Platform-wide user, tuition approval and revenue counters for admins. */
export async function getAdminStats(): Promise<AdminStats> {
  const payload = await api.get<unknown>("/admin/stats");
  const record = (payload ?? {}) as { stats?: unknown };

  return normalizeAdminStats(record.stats ?? payload);
}
