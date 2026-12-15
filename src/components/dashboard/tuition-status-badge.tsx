import { Badge } from "@/components/ui/badge";
import type { TuitionStatus } from "@/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<TuitionStatus, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

const STATUS_LABELS: Record<TuitionStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

/** Colour-coded admin approval state, shared by tutor/admin tuition screens. */
export function TuitionStatusBadge({
  status,
  className,
}: {
  status: TuitionStatus;
  className?: string;
}) {
  const known = status in STATUS_STYLES ? status : "pending";

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-5 rounded-full px-2 text-[10px] font-semibold tracking-wide uppercase",
        STATUS_STYLES[known],
        className
      )}
    >
      {STATUS_LABELS[known]}
    </Badge>
  );
}
