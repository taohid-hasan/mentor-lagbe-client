"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { isNavLinkActive, NAV_LINKS } from "@/components/layout/nav-links";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggleSlot } from "@/components/shared/theme-toggle-slot";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const { user, isPending } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/85 backdrop-blur-md supports-backdrop-filter:bg-background/70">
      <Container className="flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <Logo size="default" />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = isNavLinkActive(link.href, pathname);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggleSlot className="hidden lg:block" />

          <div className="hidden items-center gap-2 lg:flex">
            {isPending ? (
              <div className="flex items-center gap-2" aria-hidden>
                <Skeleton className="size-9 rounded-full" />
                <Skeleton className="h-3.5 w-20" />
              </div>
            ) : user ? (
              <UserMenu user={user} />
            ) : (
              <>
                <Button
                  variant="ghost"
                  nativeButton={false}
                  render={<Link href="/sign-in" />}
                >
                  Sign In
                </Button>
                <Button nativeButton={false} render={<Link href="/sign-up" />}>
                  Sign Up
                </Button>
              </>
            )}
          </div>

          <MobileNav user={user} isPending={isPending} />
        </div>
      </Container>
    </header>
  );
}
