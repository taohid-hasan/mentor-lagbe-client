"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCw, ServerCrash } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Root error boundary for public pages and unexpected crashes. */
export default function RootError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-svh flex-1 flex-col overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 size-72 rounded-full bg-destructive/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 size-72 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <header className="w-full border-b border-border/60 bg-background/80 backdrop-blur-sm">
        <Container className="flex h-16 items-center">
          <Logo size="default" />
        </Container>
      </header>

      <main className="flex flex-1 items-center py-12 sm:py-16">
        <Container className="flex justify-center">
          <div
            role="alert"
            className="w-full max-w-xl rounded-3xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-10"
          >
            <span
              aria-hidden
              className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive dark:bg-destructive/20"
            >
              <ServerCrash className="size-7" />
            </span>

            <p className="text-[11px] font-semibold tracking-wide text-destructive uppercase">
              Unexpected error
            </p>
            <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Something went wrong
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              An unexpected error interrupted this page. Nothing was lost — try
              loading it again, or return to the home page.
            </p>

            {error.digest ? (
              <p className="mt-4 inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-[11px] break-all text-muted-foreground">
                Reference: {error.digest}
              </p>
            ) : null}

            <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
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
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}
