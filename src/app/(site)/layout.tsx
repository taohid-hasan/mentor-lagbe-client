import type { ReactNode } from "react";
import { Suspense } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/** Public marketing/browse pages: sticky navbar + content + footer. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/*
        The header reads `usePathname()` for active links, which can't resolve
        while prerendering a dynamic route (`/tuitions/[id]`), so it streams in
        behind a same-height placeholder to keep the static shell intact.
      */}
      <Suspense
        fallback={
          <div
            aria-hidden
            className="sticky top-0 z-50 h-16 w-full border-b border-border/70 bg-background/85 backdrop-blur-md"
          />
        }
      >
        <SiteHeader />
      </Suspense>
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}
