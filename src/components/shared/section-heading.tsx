import * as React from "react";

import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  /** Small pill above the title, e.g. "How it works". */
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Center the heading block (default) or align it left for dashboard pages. */
  align?: "center" | "left";
  /** h1 for page heroes, h2 (default) for sections, h3 for cards. */
  as?: "h1" | "h2" | "h3";
  className?: string;
  titleClassName?: string;
  descriptionClassName?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
};

/**
 * Single source of truth for heading style across the whole app.
 * Every page/section uses this so titles, sizes and spacing never drift.
 */
function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  as: Heading = "h2",
  className,
  titleClassName,
  descriptionClassName,
  action,
  children,
}: SectionHeadingProps) {
  const centered = align === "center";

  const headingSize =
    Heading === "h1"
      ? "text-3xl sm:text-4xl lg:text-5xl"
      : Heading === "h3"
        ? "text-xl sm:text-2xl"
        : "text-2xl sm:text-3xl lg:text-4xl";

  return (
    <div
      data-slot="section-heading"
      className={cn(
        "flex flex-col gap-3",
        centered ? "items-center text-center" : "items-start text-left",
        action && "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div
        className={cn(
          "flex flex-col gap-3",
          centered ? "items-center" : "items-start",
          action && "sm:max-w-2xl"
        )}
      >
        {eyebrow ? (
          <span className="inline-flex w-fit items-center rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
            {eyebrow}
          </span>
        ) : null}

        <Heading
          className={cn(
            "font-heading font-semibold text-balance text-foreground",
            headingSize,
            titleClassName
          )}
        >
          {title}
        </Heading>

        {description ? (
          <p
            className={cn(
              "max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base",
              centered && "mx-auto",
              descriptionClassName
            )}
          >
            {description}
          </p>
        ) : null}

        {children}
      </div>

      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export { SectionHeading };
