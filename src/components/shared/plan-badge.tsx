import { Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Plan } from "@/types";

type PlanBadgeProps = {
  plan?: Plan | null;
  className?: string;
};

/** Amber Pro / muted Free pill, used for the same meaning everywhere. */
export function PlanBadge({ plan, className }: PlanBadgeProps) {
  const isPro = plan === "pro";

  return (
    <Badge
      variant="outline"
      title={isPro ? "Pro plan" : "Free plan"}
      className={cn(
        "h-5 gap-1 rounded-full px-2 text-[10px] font-semibold tracking-wide uppercase",
        isPro
          ? "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:text-amber-400"
          : "text-muted-foreground",
        className
      )}
    >
      {isPro ? <Sparkles aria-hidden /> : null}
      {isPro ? "Pro" : "Free"}
    </Badge>
  );
}
