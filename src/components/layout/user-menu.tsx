"use client";

import Link from "next/link";
import { ChevronDown, LayoutDashboard, Loader2, LogOut, UserRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlanBadge } from "@/components/shared/plan-badge";
import { RoleBadge } from "@/components/shared/role-badge";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { useSignOut } from "@/hooks/use-sign-out";
import { initialsOf } from "@/lib/format";
import type { User } from "@/types";

export function UserMenu({ user }: { user: User }) {
  const { signOut, isSigningOut } = useSignOut();
  const isPro = user.plan === "pro";
  const isVerifiedProTutor = user.role === "tutor" && isPro;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-10 max-w-52 gap-2 rounded-full pr-2 pl-1.5 hover:bg-muted"
          />
        }
      >
        <Avatar size="default">
          {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {initialsOf(user.name)}
          </AvatarFallback>
        </Avatar>

        <span className="hidden min-w-0 flex-col items-start text-left leading-tight sm:flex">
          <span className="flex w-full items-center gap-1.5">
            <span className="truncate text-sm font-medium">{user.name}</span>
            {isPro ? (
              <PlanBadge plan="pro" className="h-4 shrink-0 px-1.5 text-[9px]" />
            ) : null}
          </span>
          <span className="w-full truncate text-[11px] text-muted-foreground capitalize">
            {user.role}
            {isVerifiedProTutor ? " · Verified" : ""}
          </span>
        </span>

        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-3 py-2">
            <Avatar size="lg">
              {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
              <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                {initialsOf(user.name)}
              </AvatarFallback>
            </Avatar>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">
                {user.name}
              </span>
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </span>
              <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <RoleBadge role={user.role} />
                <PlanBadge plan={user.plan} />
                {isVerifiedProTutor ? <VerifiedBadge /> : null}
              </span>
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link href="/dashboard" />}>
          <LayoutDashboard />
          Dashboard
        </DropdownMenuItem>

        <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
          <UserRound />
          Update Profile
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={isSigningOut}
          onClick={() => void signOut()}
        >
          {isSigningOut ? <Loader2 className="animate-spin" /> : <LogOut />}
          {isSigningOut ? "Signing out…" : "Sign Out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
