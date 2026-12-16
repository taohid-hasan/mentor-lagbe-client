import { getStudentBookmarks } from "@/lib/bookmarks";

/**
 * Tiny module-level store shared by every bookmark heart on the page.
 *
 * The listing pages render up to nine cards, so the saved-id set is fetched
 * once and kept in memory. Hearts subscribe to it, which keeps the browse page,
 * details page and dashboard in sync without a context provider.
 */
let savedIds: Set<string> | null = null;
let inFlight: Promise<Set<string>> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

/** `null` until the first successful load. */
export function getSavedIds(): Set<string> | null {
  return savedIds;
}

export function isSavedLocally(tuitionId: string): boolean {
  return savedIds?.has(tuitionId) ?? false;
}

export function subscribeToBookmarks(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Loads (once) the ids the student has saved. Callers handle failures. */
export function loadBookmarks(force = false): Promise<Set<string>> {
  if (!force && savedIds) return Promise.resolve(savedIds);
  if (!force && inFlight) return inFlight;

  const pending = getStudentBookmarks()
    .then((items) => {
      savedIds = new Set(items.map((item) => item.id).filter(Boolean));
      emit();
      return savedIds;
    })
    .finally(() => {
      if (inFlight === pending) inFlight = null;
    });

  inFlight = pending;
  return pending;
}

/**
 * Optimistic/local flip; also used after the server confirms a change.
 * A no-op until the saved list has loaded at least once — otherwise we'd
 * overwrite the unknown real list with a single id.
 */
export function setSavedState(tuitionId: string, saved: boolean) {
  if (!savedIds) return;
  if (saved) savedIds.add(tuitionId);
  else savedIds.delete(tuitionId);
  emit();
}

/** Replaces the cache with the id list returned by a bookmark mutation. */
export function syncSavedIds(ids: string[]) {
  savedIds = new Set(ids);
  emit();
}
