import { Loader2 } from "lucide-react";

import { Logo } from "@/components/shared/logo";

/** Shown while the session is still loading or a redirect is in flight. */
export function SessionLoading({ label = "Checking your session…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center"
    >
      <Logo size="default" />
      <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {label}
      </span>
    </div>
  );
}
