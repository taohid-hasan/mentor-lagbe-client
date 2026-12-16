import { BadgeCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type VerifiedBadgeProps = {
  className?: string;
  label?: string;
};

/**
 * Emerald verified pill. Shown only for Pro tutors (never for free tutors or
 * students) so the check always means "verified Pro tutor".
 */
export function VerifiedBadge({ className, label = "Verified" }: VerifiedBadgeProps) {
  return (
    <Badge
      variant="outline"
      title="Verified Pro tutor"
      className={cn(
        "h-5 gap-1 rounded-full border-emerald-500/30 bg-emerald-500/10 px-2 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:border-emerald-400/30 dark:text-emerald-400",
        className
      )}
    >
      <BadgeCheck aria-hidden />
      {label}
    </Badge>
  );
}
