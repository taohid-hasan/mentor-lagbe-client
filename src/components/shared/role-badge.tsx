import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Role } from "@/types";

const roleStyles: Record<Role, string> = {
  student: "bg-primary/10 text-primary dark:bg-primary/15",
  tutor: "bg-accent text-accent-foreground",
  admin:
    "bg-destructive/10 text-rose-700 dark:bg-destructive/20 dark:text-rose-300",
};

const roleLabels: Record<Role, string> = {
  student: "Student",
  tutor: "Tutor",
  admin: "Admin",
};

type RoleBadgeProps = {
  role?: Role | null;
  className?: string;
};

/** Colored Student / Tutor / Admin pill, used for the same meaning everywhere. */
export function RoleBadge({ role, className }: RoleBadgeProps) {
  if (!role) return null;

  return (
    <Badge
      variant="secondary"
      className={cn(
        "h-5 rounded-full border-0 px-2 text-[11px] font-semibold tracking-wide uppercase",
        roleStyles[role],
        className
      )}
    >
      {roleLabels[role]}
    </Badge>
  );
}
