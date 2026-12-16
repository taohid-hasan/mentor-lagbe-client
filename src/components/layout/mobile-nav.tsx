"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Loader2, LogOut, Menu, UserRound } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { PlanBadge } from "@/components/shared/plan-badge";
import { RoleBadge } from "@/components/shared/role-badge";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { isNavLinkActive, NAV_LINKS } from "@/components/layout/nav-links";
import { useSignOut } from "@/hooks/use-sign-out";
import { initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

type MobileNavProps = {
  user: User | null;
  isPending: boolean;
};

export function MobileNav({ user, isPending }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { signOut, isSigningOut } = useSignOut();

  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-full lg:hidden"
            aria-label="Open navigation menu"
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-[20rem] max-w-[85vw] gap-0 p-0 sm:max-w-sm"
      >
        <SheetHeader className="border-b border-border/70 p-5 pr-12">
          <SheetTitle className="sr-only">MentorLagbe navigation</SheetTitle>
          <Logo size="sm" onClick={close} />
        </SheetHeader>

        <nav className="flex flex-col gap-1 overflow-y-auto p-4">
          {NAV_LINKS.map((link) => {
            const active = isNavLinkActive(link.href, pathname);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            );
          })}

          {user ? (
            <>
              <Separator className="my-3" />
              <Link
                href="/dashboard"
                onClick={close}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <LayoutDashboard className="size-4" />
                Dashboard
              </Link>
              <Link
                href="/dashboard/profile"
                onClick={close}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <UserRound className="size-4" />
                Update Profile
              </Link>
            </>
          ) : null}
        </nav>

        <div className="mt-auto border-t border-border/70 p-4">
          {isPending ? (
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ) : user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Avatar size="lg">
                  {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {initialsOf(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <RoleBadge role={user.role} />
                <PlanBadge plan={user.plan} />
                {user.role === "tutor" && user.plan === "pro" ? (
                  <VerifiedBadge />
                ) : null}
              </div>

              <Button
                variant="outline"
                className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={isSigningOut}
                onClick={() => {
                  close();
                  void signOut();
                }}
              >
                {isSigningOut ? <Loader2 className="animate-spin" /> : <LogOut />}
                {isSigningOut ? "Signing out…" : "Sign Out"}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                nativeButton={false}
                onClick={close}
                render={<Link href="/sign-in" />}
              >
                Sign In
              </Button>
              <Button
                nativeButton={false}
                onClick={close}
                render={<Link href="/sign-up" />}
              >
                Sign Up
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
