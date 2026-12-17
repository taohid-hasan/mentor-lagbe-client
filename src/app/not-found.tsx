import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Home } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  description:
    "The page you were looking for doesn't exist or has moved on MentorLagbe.",
};

/** 404 screen for unmatched routes and `notFound()` calls. */
export default function NotFound() {
  return (
    <div className="relative flex min-h-svh flex-1 flex-col overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 size-72 rounded-full bg-accent/30 blur-3xl" />
      </div>

      <header className="w-full border-b border-border/60 bg-background/80 backdrop-blur-sm">
        <Container className="flex h-16 items-center">
          <Logo size="default" />
        </Container>
      </header>

      <main className="flex flex-1 items-center py-12 sm:py-16">
        <Container className="flex justify-center">
          <div className="w-full max-w-xl rounded-3xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-primary uppercase">
              <Compass aria-hidden className="size-3.5" />
              404 · Not found
            </span>

            <p
              aria-hidden
              className="mt-5 font-heading text-6xl font-bold tracking-tight text-primary/20 sm:text-8xl"
            >
              404
            </p>

            <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              We couldn&apos;t find that page
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              The page you&apos;re looking for may have moved, been removed, or
              never existed. Check the address, or head back to one of the
              pages below.
            </p>

            <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
              <Button
                className="h-10 gap-1.5 rounded-full px-5"
                nativeButton={false}
                render={<Link href="/" />}
              >
                <Home />
                Back to Home
              </Button>
              <Button
                variant="outline"
                className="h-10 gap-1.5 rounded-full px-5"
                nativeButton={false}
                render={<Link href="/tuitions" />}
              >
                <Compass />
                Browse tuitions
              </Button>
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}
