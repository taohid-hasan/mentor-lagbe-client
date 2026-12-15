import { api, isApiError } from "@/lib/api";
import type { Application, ApplicationStatus } from "@/types";

/** `POST /student/applications` body (student phone + schedule + note). */
export type ApplyToTuitionInput = {
  tuitionId: string;
  studentPhone: string;
  preferredSchedule: string;
  studentNote?: string;
};

const STATUSES: ApplicationStatus[] = ["pending", "accepted", "rejected"];

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  const parsed = typeof value === "string" ? Number(value) : value;
  return typeof parsed === "number" && Number.isFinite(parsed) ? parsed : undefined;
}

function normalizeApplication(raw: unknown): Application {
  const doc = (raw ?? {}) as Record<string, unknown>;
  const status = STATUSES.includes(doc.status as ApplicationStatus)
    ? (doc.status as ApplicationStatus)
    : "pending";

  return {
    _id: asString(doc.id) ?? asString(doc._id) ?? "",
    tuitionId: asString(doc.tuitionId) ?? "",
    tuitionTitle: asString(doc.tuitionTitle),
    subject: asString(doc.subject),
    monthlyFee: asNumber(doc.monthlyFee) ?? asNumber(doc.budget) ?? asNumber(doc.salary),
    studentEmail: asString(doc.studentEmail) ?? "",
    studentName: asString(doc.studentName),
    studentImage: asString(doc.studentImage) ?? null,
    studentPhone: asString(doc.studentPhone),
    preferredSchedule: asString(doc.preferredSchedule),
    tutorEmail: asString(doc.tutorEmail),
    tutorName: asString(doc.tutorName),
    message: asString(doc.studentNote) ?? asString(doc.message),
    status,
    createdAt: asString(doc.appliedAt) ?? asString(doc.createdAt),
    updatedAt: asString(doc.updatedAt),
  };
}

function extractItems(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const record = payload as { items?: unknown; applications?: unknown };
    if (Array.isArray(record.items)) return record.items;
    if (Array.isArray(record.applications)) return record.applications;
  }
  return [];
}

/** `GET /student/applications` — the signed-in student's applications. */
export async function getStudentApplications(): Promise<Application[]> {
  const payload = await api.get<unknown>("/student/applications");

  return extractItems(payload)
    .map(normalizeApplication)
    .filter((application) => Boolean(application.tuitionId));
}

/** `POST /student/applications` — 409 when the student already applied. */
export async function applyToTuition(
  input: ApplyToTuitionInput
): Promise<Application> {
  const payload = await api.post<unknown>("/student/applications", {
    body: input,
  });

  const record = (payload ?? {}) as { item?: unknown };
  return normalizeApplication(record.item ?? payload);
}

/**
 * `DELETE /student/applications/:id` — withdraws a pending application.
 * The API answers `400` if the tutor already accepted or rejected it.
 */
export async function cancelApplication(applicationId: string): Promise<void> {
  await api.delete<unknown>(
    `/student/applications/${encodeURIComponent(applicationId)}`
  );
}

/** The server answers `409` when this student already applied to the tuition. */
export function isDuplicateApplicationError(error: unknown): boolean {
  return isApiError(error) && error.status === 409;
}

/** `GET /tutor/applicants` — students who applied to the signed-in tutor's tuitions. */
export async function getTutorApplicants(): Promise<Application[]> {
  const payload = await api.get<unknown>("/tutor/applicants");

  return extractItems(payload)
    .map(normalizeApplication)
    .filter((application) => Boolean(application._id));
}

/** Tutor decisions accepted by `PATCH /tutor/applications/:id/status`. */
export type TutorDecision = Extract<ApplicationStatus, "accepted" | "rejected">;

/**
 * `PATCH /tutor/applications/:id/status` — accept or reject an application.
 * Returns the updated application as saved by the server.
 */
export async function updateApplicationStatus(
  applicationId: string,
  status: TutorDecision
): Promise<Application> {
  const payload = await api.patch<{ item?: unknown }>(
    `/tutor/applications/${encodeURIComponent(applicationId)}/status`,
    { body: { status } }
  );

  return normalizeApplication(payload?.item ?? payload);
}
