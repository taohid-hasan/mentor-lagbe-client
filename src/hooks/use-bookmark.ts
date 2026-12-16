"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage, isApiError } from "@/lib/api";
import {
  getSavedIds,
  isSavedLocally,
  loadBookmarks,
  setSavedState,
  subscribeToBookmarks,
  syncSavedIds,
} from "@/lib/bookmark-store";
import {
  addBookmark,
  isBookmarkLimitError,
  removeBookmark,
} from "@/lib/bookmarks";

export type UseBookmarkResult = {
  /** Only students get bookmark controls; everyone else gets `false`. */
  isStudent: boolean;
  saved: boolean;
  pending: boolean;
  toggle: () => Promise<void>;
};

/**
 * Saved-state + optimistic toggle for a single tuition. The shared store keeps
 * every heart for the same tuition in sync (cards, details, dashboard).
 */
export function useBookmark(tuitionId: string): UseBookmarkResult {
  const { role } = useAuth();
  const router = useRouter();
  const isStudent = role === "student";

  const [saved, setSaved] = useState(() => isSavedLocally(tuitionId));
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);

  useEffect(() => {
    if (!isStudent) return;

    const sync = () => setSaved(isSavedLocally(tuitionId));
    const unsubscribe = subscribeToBookmarks(sync);
    sync();

    if (!getSavedIds()) {
      // Cards fail silently: a missing saved list just leaves hearts empty.
      void loadBookmarks().catch(() => undefined);
    }

    return unsubscribe;
  }, [isStudent, tuitionId]);

  const toggle = useCallback(async () => {
    if (!isStudent || pendingRef.current) return;

    pendingRef.current = true;
    const next = !saved;
    setSaved(next);
    setSavedState(tuitionId, next);
    setPending(true);

    try {
      const ids = next
        ? await addBookmark(tuitionId)
        : await removeBookmark(tuitionId);

      if (ids) syncSavedIds(ids);

      toast.success(next ? "Saved to bookmarks" : "Removed from bookmarks", {
        description: next
          ? "Find it under Saved tuitions in your dashboard."
          : undefined,
      });
    } catch (error) {
      if (next && isApiError(error) && error.status === 409) {
        setSaved(true);
        setSavedState(tuitionId, true);
        toast.success("Already in your bookmarks");
        return;
      }

      setSaved(!next);
      setSavedState(tuitionId, !next);

      if (next && isBookmarkLimitError(error)) {
        toast.error("Free plan limit reached", {
          description:
            "Free students can save up to 5 tuitions. Upgrade to Pro for unlimited bookmarks.",
          action: {
            label: "Upgrade to Pro",
            onClick: () => router.push("/pricing"),
          },
        });
      } else {
        toast.error("Couldn't update bookmarks", {
          description: getErrorMessage(error, "Please try again in a moment."),
        });
      }
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }, [isStudent, saved, tuitionId, router]);

  return { isStudent, saved, pending, toggle };
}
