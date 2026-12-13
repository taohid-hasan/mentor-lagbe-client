import type { ApiErrorBody } from "@/types";

/**
 * HTTP client for the Express API.
 *
 * - Base URL comes from `NEXT_PUBLIC_API_URL` (origin only) and every request
 *   is sent to `{origin}/api/<path>`.
 * - Cookies are always sent so `GET /api/jwt` can read the BetterAuth session.
 * - The JWT is cached in memory, reused for every call, and refreshed once when
 *   the API answers `401` (expired/rotated token).
 * - Non-2xx responses throw a typed {@link ApiError} carrying the server
 *   `{ message }` so callers (and sonner toasts) can show real errors.
 */

const DEFAULT_API_ORIGIN = "http://localhost:5000";

/** Origin of the API, without a trailing slash or `/api` suffix. */
export const API_ORIGIN = (() => {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();

  if (!raw) return DEFAULT_API_ORIGIN;

  try {
    return new URL(raw).origin;
  } catch {
    return raw.replace(/\/+$/, "");
  }
})();

/** Base for every API call, e.g. `http://localhost:5000/api`. */
export const API_BASE_URL = `${API_ORIGIN}/api`;

/* -------------------------------------------------------------------------- */
/*                                    Errors                                  */
/* -------------------------------------------------------------------------- */

export class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }

  /** `true` when the session expired or the user is signed out. */
  get isUnauthorized() {
    return this.status === 401;
  }

  /** `true` when the user is signed in but lacks the required role/plan. */
  get isForbidden() {
    return this.status === 403 || this.status === 402;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Safe message for toasts: server message first, then any `Error`. */
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (isApiError(error) && error.message) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

async function toApiError(response: Response): Promise<ApiError> {
  const payload = await readBody(response);
  return new ApiError(extractMessage(payload, response.status), response.status, payload);
}

function extractMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object") {
    const body = payload as ApiErrorBody;
    if (typeof body.message === "string" && body.message.trim()) return body.message;
    if (typeof body.error === "string" && body.error.trim()) return body.error;
  }

  if (typeof payload === "string" && payload.trim() && !payload.trim().startsWith("<")) {
    return payload.trim();
  }

  switch (status) {
    case 401:
      return "You need to sign in to continue.";
    case 403:
      return "You don't have permission to do that.";
    case 404:
      return "We couldn't find what you were looking for.";
    case 409:
      return "That action has already been done.";
    default:
      return "Something went wrong. Please try again.";
  }
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json().catch(() => null);
  }

  const text = await response.text().catch(() => "");
  return text || null;
}

/* -------------------------------------------------------------------------- */
/*                                   JWT cache                                */
/* -------------------------------------------------------------------------- */

let cachedJwt: string | null = null;
let pendingJwt: Promise<string> | null = null;

/** Call after sign-in / sign-out / role or plan changes. */
export function clearJwtCache() {
  cachedJwt = null;
  pendingJwt = null;
}

/**
 * Returns the API JWT, using the BetterAuth session cookie.
 * Concurrent callers share a single request.
 */
export async function getJwt(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedJwt) return cachedJwt;
  if (!forceRefresh && pendingJwt) return pendingJwt;

  pendingJwt = (async () => {
    const response = await fetch(`${API_BASE_URL}/jwt`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!response.ok) throw await toApiError(response);

    const data = (await readBody(response)) as { token?: string } | null;
    const token = data?.token;

    if (!token) {
      throw new ApiError("We couldn't verify your session. Please sign in again.", 401, data);
    }

    cachedJwt = token;
    return token;
  })();

  try {
    return await pendingJwt;
  } finally {
    pendingJwt = null;
  }
}

/* -------------------------------------------------------------------------- */
/*                                 Requests                                   */
/* -------------------------------------------------------------------------- */

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export type ApiRequestOptions = Omit<RequestInit, "method" | "body"> & {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  /** JSON body or `FormData` (FormData keeps its own content type). */
  body?: unknown;
  /** Query string values; `null`/`undefined`/`""` are dropped. */
  params?: QueryParams;
  /**
   * Attach the JWT. Default `true`. Set `false` for public endpoints to skip
   * the token request entirely.
   */
  auth?: boolean;
  /** Internal: retry once after refreshing the JWT on `401`. */
  retryOnUnauthorized?: boolean;
};

function buildUrl(path: string, params?: QueryParams): string {
  const isAbsolute = /^https?:\/\//i.test(path);
  const base = isAbsolute
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  if (!params) return base;

  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }

  const query = search.toString();
  if (!query) return base;

  return `${base}${base.includes("?") ? "&" : "?"}${query}`;
}

function buildInit(options: ApiRequestOptions, token: string | null): RequestInit {
  const { method = "GET", body, params, auth, retryOnUnauthorized, headers, ...rest } = options;

  void params;
  void auth;
  void retryOnUnauthorized;

  const init: RequestInit = {
    method,
    credentials: "include",
    cache: "no-store",
    ...rest,
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers as Record<string, string> | undefined),
    },
  };

  if (body instanceof FormData) {
    init.body = body;
    return init;
  }

  if (body !== undefined) {
    init.body = JSON.stringify(body);
    (init.headers as Record<string, string>)["Content-Type"] = "application/json";
  }

  return init;
}

/**
 * Low-level typed fetch. Prefer the `api.get/post/...` helpers below.
 *
 * ```ts
 * const tuition = await api.get<Tuition>(`/tuitions/${id}`);
 * const { token } = await api.post<{ token: string }>("/auth/something", { body });
 * const list = await api.get<Paginated<Tuition>>("/tuitions", {
 *   auth: false,
 *   params: { page: 2, search: "math" },
 * });
 * ```
 */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { auth = true, retryOnUnauthorized = true } = options;
  const url = buildUrl(path, options.params);

  let token: string | null = null;
  let tokenUnavailable = false;

  if (auth) {
    // A missing session is not fatal here: public routes work without a token,
    // and protected routes will surface the real 401 from the API.
    token = await getJwt().catch(() => {
      tokenUnavailable = true;
      return null;
    });
  }

  let response = await fetch(url, buildInit(options, token));

  if (response.status === 401 && auth && retryOnUnauthorized && !tokenUnavailable) {
    clearJwtCache();
    token = await getJwt(true).catch(() => null);
    response = await fetch(url, buildInit({ ...options, retryOnUnauthorized: false }, token));
  }

  const payload = await readBody(response);

  if (!response.ok) {
    throw new ApiError(extractMessage(payload, response.status), response.status, payload);
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "GET" }),

  post: <T>(path: string, options?: Omit<ApiRequestOptions, "method">) =>
    apiFetch<T>(path, { ...options, method: "POST" }),

  patch: <T>(path: string, options?: Omit<ApiRequestOptions, "method">) =>
    apiFetch<T>(path, { ...options, method: "PATCH" }),

  put: <T>(path: string, options?: Omit<ApiRequestOptions, "method">) =>
    apiFetch<T>(path, { ...options, method: "PUT" }),

  delete: <T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
};
