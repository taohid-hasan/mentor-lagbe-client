import Link from "next/link";
import { ArrowRight, GraduationCap, ServerCrash } from "lucide-react";

import { Container } from "@/components/shared/container";
import { RefreshButton } from "@/components/shared/refresh-button";
import { SectionHeading } from "@/components/shared/section-heading";
import { TuitionCard, TuitionCardSkeleton } from "@/components/tuition/tuition-card";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getErrorMessage } from "@/lib/api";
import { getLatestTuitions } from "@/lib/tuitions";
import { cn } from "@/lib/utils";
import type { Tuition } from "@/types";

const FEATURED_LIMIT = 6;

function FeaturedSection({
  children,
  showBrowse = true,
}: {
  children: React.ReactNode;
  showBrowse?: boolean;
}) {
  return (
    <section
      id="featured-tuitions"
      aria-labelledby="featured-tuitions-heading"
      className="border-y border-border/60 bg-muted/25 py-14 sm:py-16 lg:py-20"
    >
      <Container className="flex flex-col gap-8">
        <SectionHeading
          align="left"
          eyebrow="Fresh listings"
          title={<span id="featured-tuitions-heading">Featured tuitions</span>}
          description="The newest approved tuitions from verified tutors — updated as soon as they are posted."
          action={
            showBrowse ? (
              <Link
                href="/tuitions"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full")}
              >
                Browse all
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            ) : null
          }
        />

        {children}
      </Container>
    </section>
  );
}

function CardsGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

/** Shown by `<Suspense>` while `GET /tuitions/latest` is in flight. */
export function FeaturedTuitionsFallback() {
  return (
    <FeaturedSection showBrowse={false}>
      <span role="status" className="sr-only">
        Loading featured tuitions…
      </span>
      <CardsGrid>
        {Array.from({ length: FEATURED_LIMIT }).map((_, index) => (
          <TuitionCardSkeleton key={index} />
        ))}
      </CardsGrid>
    </FeaturedSection>
  );
}

/**
 * Server-fetched featured tuitions (6 latest approved).
 * Failures and an empty database both render an intentional empty state so the
 * landing page never shows a blank row.
 */
export async function FeaturedTuitions() {
  let tuitions: Tuition[] = [];
  let errorMessage: string | null = null;

  try {
    tuitions = await getLatestTuitions(FEATURED_LIMIT);
  } catch (error) {
    errorMessage = getErrorMessage(error, "We couldn't load tuitions right now.");
  }

  return (
    <FeaturedSection>
      {errorMessage ? (
        <Empty className="border border-dashed border-border bg-background/70 py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="size-11 rounded-full">
              <ServerCrash aria-hidden />
            </EmptyMedia>
            <EmptyTitle className="text-base">Tuitions are unavailable</EmptyTitle>
            <EmptyDescription>{errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-none flex-row justify-center gap-2">
            <RefreshButton />
            <Link
              href="/tuitions"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-full")}
            >
              Open tuitions page
            </Link>
          </EmptyContent>
        </Empty>
      ) : tuitions.length === 0 ? (
        <Empty className="border border-dashed border-border bg-background/70 py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="size-11 rounded-full">
              <GraduationCap aria-hidden />
            </EmptyMedia>
            <EmptyTitle className="text-base">No tuitions posted yet</EmptyTitle>
            <EmptyDescription>
              New tuitions appear here the moment our team approves them. Create a
              free tutor account to post the first one.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-none flex-row justify-center gap-2">
            <Link
              href="/sign-up"
              className={cn(buttonVariants({ size: "sm" }), "rounded-full")}
            >
              Post a tuition
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
            <Link
              href="/tuitions"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-full")}
            >
              Browse tuitions
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <CardsGrid>
            {tuitions.map((tuition) => (
              <TuitionCard key={tuition.id} tuition={tuition} />
            ))}
          </CardsGrid>

          <div className="flex justify-center sm:hidden">
            <Link
              href="/tuitions"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-5")}
            >
              Browse all tuitions
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </>
      )}
    </FeaturedSection>
  );
}
