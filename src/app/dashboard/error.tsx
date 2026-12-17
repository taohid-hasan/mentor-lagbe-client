"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCw, ServerCrash } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";

type DashboardErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * Error boundary for every `/dashboard/...` page. It renders inside the
 * dashboard shell (sidebar + topbar stay mounted) so only the content area is
 * replaced.
 */
export default function DashboardError({
  error,
  reset,
}: DashboardErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-1 items-center justify-center py-6">
      <Empty className="max-w-2xl border border-dashed border-border bg-card py-12 sm:py-14">
        <EmptyHeader className="max-w-md">
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-full bg-destructive/10 text-destructive dark:bg-destructive/20"
          >
            <ServerCrash aria-hidden />
          </EmptyMedia>
          <p className="text-[11px] font-semibold tracking-wide text-destructive uppercase">
            Unexpected error
          </p>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            We couldn&apos;t load this page
          </h1>
          <EmptyDescription>
            An unexpected error interrupted your dashboard. Try again, or head
            back to the home page.
          </EmptyDescription>
          {error.digest ? (
            <p className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-[11px] break-all text-muted-foreground">
              Reference: {error.digest}
            </p>
          ) : null}
        </EmptyHeader>

        <EmptyContent className="max-w-none flex-row flex-wrap justify-center gap-2.5">
          <Button
            type="button"
            className="h-10 gap-1.5 rounded-full px-5"
            onClick={() => reset()}
          >
            <RotateCw />
            Try again
          </Button>
          <Button
            variant="outline"
            className="h-10 gap-1.5 rounded-full px-5"
            nativeButton={false}
            render={<Link href="/" />}
          >
            <Home />
            Back to Home
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
