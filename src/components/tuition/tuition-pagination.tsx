import Link from "next/link";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type TuitionPaginationProps = {
  page: number;
  pages: number;
  /** Current query string values (without `page`) used to build page links. */
  params: Record<string, string>;
};

/** `1 … 4 5 6 … 12` window so the control never wraps on mobile. */
function pageWindow(page: number, pages: number): (number | "ellipsis")[] {
  if (pages <= 7) {
    return Array.from({ length: pages }, (_, index) => index + 1);
  }

  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  const window: (number | "ellipsis")[] = [1];

  if (start > 2) window.push("ellipsis");
  for (let value = start; value <= end; value += 1) window.push(value);
  if (end < pages - 1) window.push("ellipsis");
  window.push(pages);

  return window;
}

export function TuitionPagination({ page, pages, params }: TuitionPaginationProps) {
  if (pages <= 1) return null;

  const hrefFor = (target: number) => {
    const query = new URLSearchParams(params);
    if (target <= 1) query.delete("page");
    else query.set("page", String(target));

    const search = query.toString();
    return search ? `/tuitions?${search}` : "/tuitions";
  };

  const linkClass = cn(
    buttonVariants({ variant: "outline", size: "sm" }),
    "h-9 min-w-9 rounded-full px-3"
  );

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className={linkClass} aria-label="Previous page">
          <ChevronLeft aria-hidden className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </Link>
      ) : (
        <span
          aria-disabled
          className={cn(linkClass, "pointer-events-none opacity-50")}
        >
          <ChevronLeft aria-hidden className="size-4" />
          <span className="hidden sm:inline">Previous</span>
        </span>
      )}

      {pageWindow(page, pages).map((value, index) =>
        value === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden
            className="inline-flex size-9 items-center justify-center text-muted-foreground"
          >
            <MoreHorizontal className="size-4" />
          </span>
        ) : (
          <Link
            key={value}
            href={hrefFor(value)}
            aria-label={`Page ${value}`}
            aria-current={value === page ? "page" : undefined}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full border text-sm font-medium transition-colors",
              value === page
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border hover:bg-muted"
            )}
          >
            {value}
          </Link>
        )
      )}

      {page < pages ? (
        <Link href={hrefFor(page + 1)} rel="next" className={linkClass} aria-label="Next page">
          <span className="hidden sm:inline">Next</span>
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span aria-disabled className={cn(linkClass, "pointer-events-none opacity-50")}>
          <span className="hidden sm:inline">Next</span>
          <ChevronRight aria-hidden className="size-4" />
        </span>
      )}
    </nav>
  );
}
