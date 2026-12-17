/**
 * Domain types mirroring the Express/MongoDB API contract.
 * Only four collections exist: users, tuitions, applications, payments.
 */

/* -------------------------------------------------------------------------- */
/*                                   Shared                                   */
/* -------------------------------------------------------------------------- */

export type Role = "student" | "tutor" | "admin";

export type Plan = "free" | "pro";

/** Shape of the API error body: `{ message: string }`. */
export type ApiErrorBody = {
  message?: string;
  error?: string;
};

/** Paginated list response used by `/tuitions`. */
export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pages: number;
};

/* -------------------------------------------------------------------------- */
/*                                    User                                    */
/* -------------------------------------------------------------------------- */

export type User = {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string | null;
  role: Role;
  phone?: string;
  bio?: string;
  plan: Plan;
  /** Tuition ids saved by a student. */
  bookmarks?: string[];
  createdAt?: string;
  updatedAt?: string;
};

/** Payload accepted by `PATCH /users/me`. */
export type UpdateProfileInput = {
  name?: string;
  phone?: string;
  bio?: string;
  image?: string;
};

/* -------------------------------------------------------------------------- */
/*                                  Tuition                                   */
/* -------------------------------------------------------------------------- */

/** Server writes `mode` as online/offline/both (`hybrid` and `home` are tolerated). */
export type TuitionMode = "online" | "offline" | "both" | "hybrid" | "home";

export type TuitionStatus = "pending" | "approved" | "rejected";

export type Review = {
  id?: string;
  studentEmail: string;
  studentName?: string;
  rating: number;
  feedback?: string;
  createdAt?: string;
  updatedAt?: string;
};

/** Payload accepted by `POST /student/tuitions/:id/reviews`. */
export type ReviewInput = {
  rating: number;
  feedback: string;
};

export type Tuition = {
  /** Server adds a string `id` next to the ObjectId `_id`. */
  id: string;
  _id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  /** Monthly budget / tutor salary offered. */
  budget: number;
  description: string;
  location?: string;
  daysPerWeek?: number;
  duration?: string;
  studentsNeeded?: number;
  banner?: string;
  approvalStatus: TuitionStatus;
  isActive: boolean;
  tutorEmail?: string;
  tutorName?: string;
  tutorImage?: string | null;
  /** Tutor's current plan; `"pro"` tutors show the verified badge on listings. */
  tutorPlan?: Plan;
  reviews?: Review[];
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

/** Accuracy of the list filters endpoint (`GET /tuitions/filters`). */
export type TuitionFilters = {
  subjects: string[];
  classLevels: string[];
};

/**
 * Payload accepted by `POST /tutor/tuitions` (and, partially, by
 * `PATCH /tutor/tuitions/:id`). The server normalises `mode` to "Online" or
 * "Offline", requires a positive `monthlyFee` and accepts 1–7 `daysPerWeek`.
 */
export type TuitionInput = {
  title: string;
  subject: string;
  classLevel: string;
  mode: "Online" | "Offline";
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  description: string;
  /** ImgBB URL shown as the tuition banner; empty string clears it. */
  bannerImage?: string;
};

/* -------------------------------------------------------------------------- */
/*                                 Application                                */
/* -------------------------------------------------------------------------- */

export type ApplicationStatus = "pending" | "accepted" | "rejected";

export type Application = {
  _id: string;
  tuitionId: string;
  tuitionTitle?: string;
  subject?: string;
  /** Monthly fee of the tuition when the student applied. */
  monthlyFee?: number;
  studentEmail: string;
  studentName?: string;
  studentImage?: string | null;
  studentPhone?: string;
  preferredSchedule?: string;
  tutorEmail?: string;
  tutorName?: string;
  message?: string;
  status: ApplicationStatus;
  createdAt?: string;
  updatedAt?: string;
};

/* -------------------------------------------------------------------------- */
/*                                  Payment                                   */
/* -------------------------------------------------------------------------- */

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

/** Payment document stored by `POST /payments/verify` / webhook. */
export type Payment = {
  id?: string;
  _id?: string;
  userEmail: string;
  userName?: string;
  userRole?: Role;
  planName?: string;
  amount: number;
  currency?: string;
  transactionId?: string;
  stripeSessionId?: string;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  createdAt?: string;
  updatedAt?: string;
};

/** Response from `POST /payments/checkout`. */
export type CheckoutResponse = {
  url: string;
  sessionId?: string;
};

/** Response from `POST /payments/verify`. */
export type VerifyPaymentResponse = {
  message: string;
  plan: Plan;
  alreadyProcessed: boolean;
  payment: Payment | null;
};
