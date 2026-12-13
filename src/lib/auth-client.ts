"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

import { API_ORIGIN, clearJwtCache } from "@/lib/api";

/**
 * BetterAuth browser client.
 *
 * `baseURL` is the API origin; BetterAuth appends its `/api/auth` base path.
 * The server adds `role`, `phone`, `bio` and `plan` to the user model, so those
 * fields are inferred here and become available on the session user.
 */
export const authClient = createAuthClient({
  baseURL: API_ORIGIN,
  fetchOptions: {
    credentials: "include",
    onSuccess: (context) => {
      // Sign-in/out and profile updates can change the claims inside the JWT
      // (role, plan), so drop the cached token and let the next call refetch it.
      const url = context.request.url?.toString() ?? "";

      if (/\/(sign-in|sign-up|sign-out|update-user)\b/.test(url)) {
        clearJwtCache();
      }
    },
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: false,
          defaultValue: "student",
        },
        phone: {
          type: "string",
          required: false,
        },
        bio: {
          type: "string",
          required: false,
        },
        plan: {
          type: "string",
          required: false,
          defaultValue: "free",
        },
      },
    }),
  ],
});

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthUser = AuthSession["user"];

export const { signIn, signUp, signOut, useSession } = authClient;
