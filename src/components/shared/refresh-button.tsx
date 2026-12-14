"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type RefreshButtonProps = {
  label?: string;
  className?: string;
};

/**
 * Re-runs the nearest server render (server-fetched section) without a reload.
 * Used by the error state of API-backed sections.
 */
export function RefreshButton({ label = "Try again", className }: RefreshButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn("rounded-full", className)}
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
    >
      <RotateCw aria-hidden className={cn("size-3.5", isPending && "animate-spin")} />
      {isPending ? "Refreshing…" : label}
    </Button>
  );
}
