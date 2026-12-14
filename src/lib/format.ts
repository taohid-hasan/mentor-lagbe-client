/** Tiny shared formatters/helpers (kept dependency-free). */

/** "Taohid Hasan" → "TH" (max two letters, safe on empty names). */
export function initialsOf(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "ML";

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
