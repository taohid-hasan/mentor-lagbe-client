import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  description?: string;
  /** Small label above the title, e.g. "Student dashboard". */
  eyebrow?: string;
  /** Right-aligned buttons/links. */
  actions?: ReactNode;
  className?: string;
};

/**
 * Page-level heading used by every dashboard screen, so titles, sizes and the
 * actions row stay identical across roles.
 */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="min-w-0 space-y-1">
        {eyebrow ? (
          <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">
            {eyebrow}
          </p>
        ) : null}

        <h1 className="font-heading text-2xl leading-tight font-bold tracking-tight text-balance text-foreground sm:text-3xl">
          {title}
        </h1>

        {description ? (
          <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
