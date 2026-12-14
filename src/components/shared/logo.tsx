import Link from "next/link";
import { GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";

const sizes = {
  sm: { mark: "size-7 rounded-lg", icon: "size-4", text: "text-lg" },
  default: { mark: "size-9 rounded-xl", icon: "size-5", text: "text-xl" },
  lg: { mark: "size-11 rounded-2xl", icon: "size-6", text: "text-2xl" },
} as const;

type LogoProps = {
  href?: string;
  size?: keyof typeof sizes;
  /** Hide the "MentorLagbe" wordmark and render the mark only. */
  iconOnly?: boolean;
  onClick?: () => void;
  className?: string;
};

/**
 * The MentorLagbe brand mark. Always use this component (navbar, footer,
 * dashboard, auth pages) so the logo keeps one size, weight and color.
 */
export function Logo({
  href = "/",
  size = "default",
  iconOnly = false,
  onClick,
  className,
}: LogoProps) {
  const s = sizes[size];

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="MentorLagbe home"
      className={cn(
        "group/logo inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-sm ring-1 ring-primary/20 transition-transform group-hover/logo:-rotate-6",
          s.mark
        )}
      >
        <GraduationCap className={s.icon} strokeWidth={2.2} />
      </span>

      {iconOnly ? (
        <span className="sr-only">MentorLagbe</span>
      ) : (
        <span
          className={cn(
            "font-heading leading-none font-bold tracking-tight text-foreground",
            s.text
          )}
        >
          Mentor<span className="text-primary">Lagbe</span>
        </span>
      )}
    </Link>
  );
}
