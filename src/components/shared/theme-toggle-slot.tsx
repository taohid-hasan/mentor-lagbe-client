import { cn } from "@/lib/utils";

/**
 * Reserved space for the theme toggle (wired up in C23) so the topbar/navbar
 * don't shift when the button lands.
 */
export function ThemeToggleSlot({ className }: { className?: string }) {
  return (
    <div
      data-slot="theme-toggle-slot"
      aria-hidden
      className={cn("size-9", className)}
    />
  );
}
