import { cacheLife } from "next/cache";

/**
 * Copyright year for the footer.
 *
 * Cached so Cache Components can prerender the footer without reading the
 * clock on every render (Next 16 blocks `new Date()` during prerendering).
 */
export async function getCopyrightYear(): Promise<number> {
  "use cache";
  cacheLife("max");

  return new Date().getFullYear();
}
