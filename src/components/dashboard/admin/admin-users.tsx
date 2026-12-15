"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  LayoutDashboard,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { StyledSelect } from "@/components/dashboard/tutor/styled-select";
import { RoleBadge } from "@/components/shared/role-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import {
  getAdminUsers,
  ROLE_OPTIONS,
  updateUserRole,
} from "@/lib/admin";
import { getErrorMessage } from "@/lib/api";
import { formatDate, initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Role, User } from "@/types";

type RoleFilter = "all" | Role;

const FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "student", label: "Students" },
  { value: "tutor", label: "Tutors" },
  { value: "admin", label: "Admins" },
];

function nameOf(user: User): string {
  return user.name?.trim() || "Unnamed user";
}

function planLabel(user: User): string {
  return user.plan === "pro" ? "Pro" : "Free";
}

/** `/dashboard/admin/users` — every account + role management. */
export function AdminUsers() {
  const { user: sessionUser } = useAuth();
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<RoleFilter>("all");
  const [updatingIds, setUpdatingIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    getAdminUsers()
      .then((items) => {
        if (cancelled) return;
        setUsers(items);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setUsers(null);
        setError(getErrorMessage(reason, "We couldn't load the user list."));
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = users === null && !error;

  const counts: Record<RoleFilter, number> = {
    all: users?.length ?? 0,
    student: users?.filter((item) => item.role === "student").length ?? 0,
    tutor: users?.filter((item) => item.role === "tutor").length ?? 0,
    admin: users?.filter((item) => item.role === "admin").length ?? 0,
  };

  const visible =
    users?.filter((item) => filter === "all" || item.role === filter) ?? [];

  function retry() {
    setUsers(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function handleRoleChange(target: User, role: Role) {
    if (target.role === role || updatingIds.includes(target.id)) return;

    const previousRole = target.role;
    const label = nameOf(target);

    setUpdatingIds((ids) => [...ids, target.id]);
    // Optimistic role change — reverted below if the PATCH fails.
    setUsers(
      (items) =>
        items?.map((item) =>
          item.id === target.id ? { ...item, role } : item
        ) ?? items
    );

    try {
      const updated = await updateUserRole(target.id, role);
      setUsers(
        (items) =>
          items?.map((item) =>
            item.id === target.id
              ? { ...item, ...updated, role: updated.id ? updated.role : role }
              : item
          ) ?? items
      );
      const roleLabel =
        ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;
      toast.success("Role updated", {
        description: `${label} is now ${roleLabel === "Admin" ? "an" : "a"} ${roleLabel}.`,
      });
    } catch (reason) {
      setUsers(
        (items) =>
          items?.map((item) =>
            item.id === target.id ? { ...item, role: previousRole } : item
          ) ?? items
      );
      toast.error("Couldn't update role", {
        description: getErrorMessage(reason, "Please try again in a moment."),
      });
    } finally {
      setUpdatingIds((ids) => ids.filter((id) => id !== target.id));
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title="Users"
        description="Every account on MentorLagbe. Change a role to grant or remove tutor and admin access — updates apply immediately."
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            className="h-10 gap-1.5 rounded-full px-4"
            render={<Link href="/dashboard/admin" />}
          >
            <LayoutDashboard />
            Overview
          </Button>
        }
      />

      {loading ? (
        <div
          role="status"
          aria-label="Loading users"
          className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : null}

      {error ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RefreshCw />
            </EmptyMedia>
            <EmptyTitle>Users are unavailable</EmptyTitle>
            <EmptyDescription>{error}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5 rounded-full px-4"
              onClick={retry}
            >
              <RefreshCw />
              Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}

      {users && users.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Users />
            </EmptyMedia>
            <EmptyTitle>No users yet</EmptyTitle>
            <EmptyDescription>
              Accounts will show up here as soon as students and tutors sign
              up.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}

      {users && users.length > 0 ? (
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              {users.length} {users.length === 1 ? "user" : "users"} ·{" "}
              {counts.student} {counts.student === 1 ? "student" : "students"} ·{" "}
              {counts.tutor} {counts.tutor === 1 ? "tutor" : "tutors"} ·{" "}
              {counts.admin} {counts.admin === 1 ? "admin" : "admins"}
            </p>

            <div
              role="group"
              aria-label="Filter users by role"
              className="flex flex-wrap items-center gap-1.5"
            >
              {FILTERS.map((option) => {
                const active = filter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(option.value)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    {option.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold",
                        active
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {counts[option.value]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {visible.length === 0 ? (
            <Empty className="border border-dashed border-border bg-card py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users />
                </EmptyMedia>
                <EmptyTitle>
                  No{" "}
                  {filter === "all" ? "" : `${filter} `}
                  users
                </EmptyTitle>
                <EmptyDescription>
                  {filter === "all"
                    ? "No accounts match this view yet."
                    : `None of the accounts are ${filter}s right now. Try another role filter.`}
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-full px-4"
                  onClick={() => setFilter("all")}
                >
                  Show all users
                </Button>
              </EmptyContent>
            </Empty>
          ) : null}

          {visible.length > 0 ? (
            <>
              {/* Desktop table */}
              <div className="hidden min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-4">User</TableHead>
                      <TableHead className="px-4">Role</TableHead>
                      <TableHead className="px-4">Plan</TableHead>
                      <TableHead className="px-4">Joined</TableHead>
                      <TableHead className="px-4 text-right">
                        Change role
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visible.map((account) => {
                      const updating = updatingIds.includes(account.id);
                      const isSelf = sessionUser?.id === account.id;
                      return (
                        <TableRow key={account.id}>
                          <TableCell className="max-w-72 px-4 py-3 align-top whitespace-normal">
                            <div className="flex min-w-0 items-start gap-2.5">
                              <span
                                aria-hidden
                                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary"
                              >
                                {initialsOf(account.name || account.email)}
                              </span>
                              <div className="min-w-0">
                                <p className="flex items-center gap-1.5 truncate text-sm font-medium text-foreground">
                                  {nameOf(account)}
                                  {isSelf ? (
                                    <Badge
                                      variant="secondary"
                                      className="h-4 rounded-full px-1.5 text-[9px] font-semibold tracking-wide uppercase"
                                    >
                                      You
                                    </Badge>
                                  ) : null}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {account.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="px-4 py-3 align-top">
                            <div className="flex items-center gap-1.5">
                              <RoleBadge role={account.role} />
                              {updating ? (
                                <Loader2
                                  aria-label="Saving role"
                                  className="size-3.5 animate-spin text-muted-foreground"
                                />
                              ) : null}
                            </div>
                          </TableCell>

                          <TableCell className="px-4 py-3 align-top">
                            <Badge
                              variant="outline"
                              className={cn(
                                "h-5 rounded-full px-2 text-[10px] font-semibold tracking-wide uppercase",
                                account.plan === "pro" &&
                                  "border-amber-500/40 text-amber-700 dark:text-amber-300"
                              )}
                            >
                              {planLabel(account)}
                            </Badge>
                          </TableCell>

                          <TableCell className="px-4 py-3 align-top text-sm whitespace-nowrap text-muted-foreground">
                            {formatDate(account.createdAt) ?? "—"}
                          </TableCell>

                          <TableCell className="px-4 py-3 align-top">
                            <div className="flex flex-col items-end gap-1">
                              <div className="w-36">
                                <StyledSelect
                                  aria-label={`Role for ${nameOf(account)}`}
                                  value={account.role}
                                  disabled={isSelf || updating}
                                  onChange={(event) =>
                                    void handleRoleChange(
                                      account,
                                      event.target.value as Role
                                    )
                                  }
                                  className="h-9 rounded-full pr-8 pl-3 text-xs"
                                >
                                  {ROLE_OPTIONS.map((option) => (
                                    <option
                                      key={option.value}
                                      value={option.value}
                                    >
                                      {option.label}
                                    </option>
                                  ))}
                                </StyledSelect>
                              </div>
                              {isSelf ? (
                                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                  <ShieldCheck
                                    aria-hidden
                                    className="size-3 shrink-0"
                                  />
                                  You can&apos;t change your own role
                                </span>
                              ) : null}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile / tablet cards */}
              <ul className="grid min-w-0 gap-3 lg:hidden">
                {visible.map((account) => {
                  const updating = updatingIds.includes(account.id);
                  const isSelf = sessionUser?.id === account.id;
                  return (
                    <li
                      key={account.id}
                      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
                    >
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span
                            aria-hidden
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                          >
                            {initialsOf(account.name || account.email)}
                          </span>
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-foreground">
                              <span className="break-words">
                                {nameOf(account)}
                              </span>
                              {isSelf ? (
                                <Badge
                                  variant="secondary"
                                  className="h-4 rounded-full px-1.5 text-[9px] font-semibold tracking-wide uppercase"
                                >
                                  You
                                </Badge>
                              ) : null}
                            </p>
                            <p className="break-all text-xs text-muted-foreground">
                              {account.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <RoleBadge role={account.role} />
                          {updating ? (
                            <Loader2
                              aria-label="Saving role"
                              className="size-3.5 animate-spin text-muted-foreground"
                            />
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/60 px-3 py-2 text-xs">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <CalendarDays
                            aria-hidden
                            className="size-3.5 shrink-0"
                          />
                          Joined {formatDate(account.createdAt) ?? "—"}
                        </span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "h-5 rounded-full px-2 text-[10px] font-semibold tracking-wide uppercase",
                            account.plan === "pro" &&
                              "border-amber-500/40 text-amber-700 dark:text-amber-300"
                          )}
                        >
                          {planLabel(account)} plan
                        </Badge>
                      </div>

                      <div className="min-w-0">
                        <label
                          htmlFor={`mobile-role-${account.id}`}
                          className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase"
                        >
                          Role
                        </label>
                        <StyledSelect
                          id={`mobile-role-${account.id}`}
                          aria-label={`Role for ${nameOf(account)}`}
                          value={account.role}
                          disabled={isSelf || updating}
                          onChange={(event) =>
                            void handleRoleChange(
                              account,
                              event.target.value as Role
                            )
                          }
                          className="mt-1 h-9 rounded-full pr-8 pl-3 text-xs"
                        >
                          {ROLE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </StyledSelect>
                        {isSelf ? (
                          <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                            <ShieldCheck
                              aria-hidden
                              className="size-3 shrink-0"
                            />
                            You can&apos;t change your own role.
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
