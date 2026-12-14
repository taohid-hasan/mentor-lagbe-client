"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { clearJwtCache, getErrorMessage } from "@/lib/api";

/**
 * Signs the user out, clears the cached JWT, toasts the result and sends them
 * back home. Shared by the navbar dropdown and the mobile menu.
 */
export function useSignOut() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const signOut = useCallback(async () => {
    if (isSigningOut) return;

    setIsSigningOut(true);
    const toastId = toast.loading("Signing you out…");

    try {
      const { error } = await authClient.signOut();

      if (error) {
        throw new Error(error.message || "Could not sign you out.");
      }

      clearJwtCache();
      toast.success("Signed out", {
        id: toastId,
        description: "You have been signed out successfully.",
      });

      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error("Sign out failed", {
        id: toastId,
        description: getErrorMessage(error),
      });
    } finally {
      setIsSigningOut(false);
    }
  }, [isSigningOut, router]);

  return { signOut, isSigningOut };
}
