/** Tiny shared formatters/helpers (kept dependency-free). */

/** "Taohid Hasan" → "TH" (max two letters, safe on empty names). */
export function initialsOf(name?: string | null): string {  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "ML";

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** ISO timestamp → "14 Dec 2026". Returns `undefined` for missing dates. */
export function formatDate(value?: string | null): string | undefined {
  if (!value) return undefined;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
