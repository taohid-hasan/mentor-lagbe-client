"use client";

import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";

import { useBookmark } from "@/hooks/use-bookmark";
import { cn } from "@/lib/utils";

type BookmarkButtonProps = {
  tuitionId: string;
  tuitionTitle?: string;
  /** `icon` = round heart-style button over a card banner; `panel` = full-width details-page button. */
  variant?: "icon" | "panel";
  className?: string;
};

/**
 * Student-only bookmark toggle. Renders nothing for guests, tutors and admins.
 * Optimistic flip with rollback; free-plan 403 shows an upgrade toast action.
 */
export function BookmarkButton({
  tuitionId,
  tuitionTitle,
  variant = "icon",
  className,
}: BookmarkButtonProps) {
  const { isStudent, saved, pending, toggle } = useBookmark(tuitionId);

  if (!isStudent) return null;

  const label = saved ? "Remove from saved tuitions" : "Save tuition for later";
  const title = tuitionTitle?.trim();

  if (variant === "panel") {
    return (
      <button
        type="button"
        onClick={() => void toggle()}
        aria-pressed={saved}
        disabled={pending}
        className={cn(
          "inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-medium transition-colors",
          "hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-70",
          saved && "border-primary/40 text-primary",
          className
        )}
      >
        {pending ? (
          <Loader2 aria-hidden className="animate-spin" />
        ) : saved ? (
          <BookmarkCheck aria-hidden />
        ) : (
          <Bookmark aria-hidden />
        )}
        {saved ? "Saved" : "Save for later"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      aria-pressed={saved}
      aria-label={title ? `${label}: ${title}` : label}
      title={label}
      disabled={pending}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full bg-background/95 text-foreground shadow-sm backdrop-blur-sm transition-colors",
        "hover:bg-background hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-70",
        saved && "text-primary",
        className
      )}
    >
      {pending ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : saved ? (
        <BookmarkCheck aria-hidden className="size-4.5" />
      ) : (
        <Bookmark aria-hidden className="size-4.5" />
      )}
    </button>
  );
}
