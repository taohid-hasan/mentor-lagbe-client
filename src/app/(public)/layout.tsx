import type { ReactNode } from "react";

import { SiteHeader } from "@/components/layout/site-header";

/** Landing / public pages: sticky navbar + page content (footer lands in C4). */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
    </>
  );
}
