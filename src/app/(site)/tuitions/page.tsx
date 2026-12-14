import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, SearchX, ServerCrash } from "lucide-react";

import { Container } from "@/components/shared/container";
import { RefreshButton } from "@/components/shared/refresh-button";
import { SectionHeading } from "@/components/shared/section-heading";
import { TuitionCard } from "@/components/tuition/tuition-card";
import { TuitionFiltersBar } from "@/components/tuition/tuition-filters";
import { TuitionPagination } from "@/components/tuition/tuition-pagination";
import { TuitionsBrowserSkeleton } from "@/components/tuition/tuitions-skeleton";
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
import {
  FALLBACK_CLASS_LEVELS,
  FALLBACK_SUBJECTS,
  getTuitionFilters,
  getTuitions,
  type TuitionListResult,
} from "@/lib/tuitions";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Browse Tuitions",
  description:
    "Search and filter tuition jobs for Mathematics, Physics, English, IELTS and more by class level and mode.",
};

const PAGE_SIZE = 9;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

async function TuitionsBrowser({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  const search = firstValue(params.search).trim();
  const subject = firstValue(params.subject).trim();
  const classLevel = firstValue(params.classLevel).trim();
  const mode = firstValue(params.mode).trim();
  const page = Math.max(1, Number.parseInt(firstValue(params.page), 10) || 1);

  const [filters, result] = await Promise.all([
    // Dropdown data is optional — a failure must not hide the list/error state.
    getTuitionFilters().catch(() => ({ subjects: [], classLevels: [] })),
    getTuitions({
      search: search || undefined,
      subject: subject || undefined,
      classLevel: classLevel || undefined,
      mode: mode || undefined,
      page,
      limit: PAGE_SIZE,
    }).then(
      (value): { data: TuitionListResult | null; error: string | null } => ({
        data: value,
        error: null,
      }),
      (error: unknown) => ({
        data: null,
        error: getErrorMessage(error, "We couldn't load tuitions right now."),
      })
    ),
  ]);

  const subjects = filters.subjects.length ? filters.subjects : FALLBACK_SUBJECTS;
  const classLevels = filters.classLevels.length
    ? filters.classLevels
    : FALLBACK_CLASS_LEVELS;

  const hasFilters = Boolean(search || subject || classLevel || mode);
  const outOfRange = page > 1 && !hasFilters;

  const linkParams: Record<string, string> = {};
  if (search) linkParams.search = search;
  if (subject) linkParams.subject = subject;
  if (classLevel) linkParams.classLevel = classLevel;
  if (mode) linkParams.mode = mode;

  return (
    <div className="flex flex-col gap-6">
      <TuitionFiltersBar subjects={subjects} classLevels={classLevels} />

      {result.error || !result.data ? (
        <Empty className="border border-dashed border-border bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="size-11 rounded-full">
              <ServerCrash aria-hidden />
            </EmptyMedia>
            <EmptyTitle className="text-base">Tuitions are unavailable</EmptyTitle>
            <EmptyDescription>{result.error}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-none flex-row justify-center gap-2">
            <RefreshButton />
          </EmptyContent>
        </Empty>
      ) : result.data.items.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="size-11 rounded-full">
              <SearchX aria-hidden />
            </EmptyMedia>
            <EmptyTitle className="text-base">
              {outOfRange
                ? "This page is empty"
                : hasFilters
                  ? "No tuitions match these filters"
                  : "No tuitions posted yet"}
            </EmptyTitle>
            <EmptyDescription>
              {outOfRange
                ? "The listing changed while you were browsing — head back to the first page for the latest tuitions."
                : hasFilters
                  ? "Try a different subject, class level or mode — or clear the filters to see every tuition."
                  : "New tuitions appear here as soon as our team approves them. Create a free tutor account to post the first one."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="max-w-none flex-row flex-wrap justify-center gap-2">
            {outOfRange || hasFilters ? (
              <Link
                href="/tuitions"
                className={cn(buttonVariants({ size: "sm" }), "rounded-full")}
              >
                {outOfRange ? "Back to page 1" : "Clear filters"}
              </Link>
            ) : (
              <Link
                href="/sign-up"
                className={cn(buttonVariants({ size: "sm" }), "rounded-full")}
              >
                Post a tuition
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            )}
            <Link
              href="/pricing"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "rounded-full"
              )}
            >
              See pricing
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">{result.data.total}</span>{" "}
              {result.data.total === 1 ? "tuition" : "tuitions"} found
            </p>
            {result.data.pages > 1 ? (
              <p>
                Page {result.data.page} of {result.data.pages}
              </p>
            ) : null}
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.items.map((tuition) => (
              <li key={tuition.id} className="h-full">
                <TuitionCard tuition={tuition} />
              </li>
            ))}
          </ul>

          <TuitionPagination
            page={result.data.page}
            pages={result.data.pages}
            params={linkParams}
          />
        </>
      )}
    </div>
  );
}

export default function TuitionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <section
        aria-labelledby="browse-heading"
        className="border-b border-border/60 bg-muted/25 py-12 sm:py-14"
      >
        <Container>
          <SectionHeading
            align="left"
            as="h1"
            eyebrow="Browse"
            title={<span id="browse-heading">Find the right tuition</span>}
            description="Filter by subject, class level and teaching mode. Every listing is reviewed and approved by our team before it goes live."
          />
        </Container>
      </section>

      <Container className="py-10">
        <Suspense fallback={<TuitionsBrowserSkeleton />}>
          <TuitionsBrowser searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
