"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, RotateCcw, Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 350;

const MODE_OPTIONS = [
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
  { value: "both", label: "Hybrid" },
];

type FilterSelectProps = {
  label: string;
  allLabel: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

function FilterSelect({ label, allLabel, value, options, onChange }: FilterSelectProps) {
  // Keep an unknown/stale URL value selectable instead of silently dropping it.
  const choices = options.some((option) => option.value === value)
    ? options
    : [...options, { value, label: value }].filter((option) => option.value);

  return (
    <div className="relative">
      <label htmlFor={`filter-${label}`} className="sr-only">
        {label}
      </label>
      <select
        id={`filter-${label}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-11 w-full appearance-none rounded-full border border-border bg-background pr-9 pl-4 text-sm font-medium text-foreground shadow-sm transition-colors",
          "hover:border-primary/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          !value && "text-muted-foreground"
        )}
      >
        <option value="">{allLabel}</option>
        {choices.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

export type TuitionFiltersBarProps = {
  subjects: string[];
  classLevels: string[];
};

/**
 * Browse-page controls. The URL is the single source of truth: the search box
 * is debounced and pushed with `router.replace`, selects apply instantly and
 * every change resets pagination.
 */
export function TuitionFiltersBar({ subjects, classLevels }: TuitionFiltersBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const subject = searchParams.get("subject") ?? "";
  const classLevel = searchParams.get("classLevel") ?? "";
  const mode = searchParams.get("mode") ?? "";
  const [term, setTerm] = useState(urlSearch);
  const [syncedSearch, setSyncedSearch] = useState(urlSearch);

  // Back/forward and "reset" must overwrite whatever is in the box. Adjusting
  // state during render (instead of in an effect) keeps the input in lockstep
  // with the URL without an extra paint.
  if (syncedSearch !== urlSearch) {
    setSyncedSearch(urlSearch);
    setTerm(urlSearch);
  }

  const update = useCallback(
    (changes: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(changes)) {
        if (!value) params.delete(key);
        else params.set(key, value);
      }

      // Any filter change restarts at page 1 unless we're changing the page.
      if (!("page" in changes)) params.delete("page");

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Debounced typing → URL.
  useEffect(() => {
    const next = term.trim();
    if (next === urlSearch) return;

    const timer = setTimeout(() => update({ search: next || null }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [term, urlSearch, update]);

  const hasFilters = searchParams.toString().length > 0;

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        update({ search: term.trim() || null });
      }}
      className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))_auto]">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <label htmlFor="tuition-search" className="sr-only">
            Search tuitions by title or subject
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="tuition-search"
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search by title or subject…"
            className="h-11 rounded-full pr-10 pl-10 text-sm [&::-webkit-search-cancel-button]:hidden"
          />
          {term ? (
            <button
              type="button"
              onClick={() => {
                setTerm("");
                update({ search: null });
              }}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <X aria-hidden className="size-4" />
            </button>
          ) : null}
        </div>

        <FilterSelect
          label="Subject"
          allLabel="All subjects"
          value={subject}
          options={subjects.map((value) => ({ value, label: value }))}
          onChange={(value) => update({ subject: value || null })}
        />

        <FilterSelect
          label="Class level"
          allLabel="All classes"
          value={classLevel}
          options={classLevels.map((value) => ({ value, label: value }))}
          onChange={(value) => update({ classLevel: value || null })}
        />

        <FilterSelect
          label="Mode"
          allLabel="Any mode"
          value={mode}
          options={MODE_OPTIONS}
          onChange={(value) => update({ mode: value || null })}
        />

        <button
          type="button"
          onClick={() => {
            setTerm("");
            router.replace(pathname, { scroll: false });
          }}
          disabled={!hasFilters}
          className={cn(
            "inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border px-4 text-sm font-medium transition-colors",
            "hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
            "disabled:pointer-events-none disabled:opacity-50"
          )}
        >
          <RotateCcw aria-hidden className="size-4" />
          Reset
        </button>
      </div>
    </form>
  );
}
