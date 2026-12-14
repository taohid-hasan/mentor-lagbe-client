import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: ReactNode;
  /** One line of context under the value. */
  hint?: string;
  icon?: LucideIcon;
  className?: string;
};

/**
 * Equal-height metric card. Used by the student, tutor and admin overviews so
 * every counter looks the same.
 */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>

        {Icon ? (
          <span
            aria-hidden
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <Icon className="size-4" />
          </span>
        ) : null}
      </div>

      <p className="mt-3 font-heading text-2xl leading-none font-bold tracking-tight text-foreground">
        {value}
      </p>

      {hint ? (
        <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
