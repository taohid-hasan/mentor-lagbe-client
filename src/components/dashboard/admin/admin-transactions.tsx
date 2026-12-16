"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  DollarSign,
  LayoutDashboard,
  Receipt,
  RefreshCw,
} from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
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
import {
  formatUsd,
  getAdminTransactions,
  type AdminTransaction,
} from "@/lib/admin";
import { getErrorMessage } from "@/lib/api";
import { formatDate, initialsOf } from "@/lib/format";

function transactionIdOf(txn: AdminTransaction): string {
  return txn.transactionId || txn.stripeSessionId || "—";
}

function statusLabel(status: string): string {
  if (!status) return "Unknown";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/** `/dashboard/admin/transactions` — every Pro subscription payment + revenue. */
export function AdminTransactions() {
  const [transactions, setTransactions] = useState<AdminTransaction[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getAdminTransactions()
      .then((items) => {
        if (cancelled) return;
        setTransactions(items);
        setError(null);
      })
      .catch((reason) => {
        if (cancelled) return;
        setTransactions(null);
        setError(getErrorMessage(reason, "We couldn't load the transaction list."));
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const loading = transactions === null && !error;

  const paid = transactions?.filter((item) => item.paymentStatus === "paid") ?? [];
  const totalRevenue = paid.reduce((sum, item) => sum + item.amount, 0);

  function retry() {
    setTransactions(null);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title="Transactions"
        description="Every Pro subscription payment processed for tutors and students, with the total revenue collected so far."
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
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : null}

      {error ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RefreshCw />
            </EmptyMedia>
            <EmptyTitle>Transactions are unavailable</EmptyTitle>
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

      {transactions ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Total revenue"
            value={formatUsd(totalRevenue)}
            hint="From paid Pro subscriptions only"
            icon={DollarSign}
          />
          <StatCard
            label="Paid transactions"
            value={paid.length}
            hint={
              paid.length === 0
                ? "No completed payments yet"
                : `${paid.length} ${paid.length === 1 ? "payment" : "payments"} received`
            }
            icon={CreditCard}
          />
          <StatCard
            label="All transactions"
            value={transactions.length}
            hint={
              transactions.length === 0
                ? "Payments will appear here after checkout"
                : "Paid, pending and unfinished checkouts"
            }
            icon={Receipt}
          />
        </div>
      ) : null}

      {transactions && transactions.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Receipt />
            </EmptyMedia>
            <EmptyTitle>No transactions yet</EmptyTitle>
            <EmptyDescription>
              Pro subscription payments will show up here as soon as a tutor or
              student completes checkout.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}

      {transactions && transactions.length > 0 ? (
        <>
          <p className="text-sm text-muted-foreground">
            {transactions.length}{" "}
            {transactions.length === 1 ? "transaction" : "transactions"} ·{" "}
            {paid.length} paid · total revenue {formatUsd(totalRevenue)}
          </p>

          {/* Desktop table */}
          <div className="hidden min-w-0 overflow-x-auto rounded-2xl border border-border/70 bg-card shadow-sm lg:block">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">User name</TableHead>
                  <TableHead className="px-4">Email</TableHead>
                  <TableHead className="px-4">Role</TableHead>
                  <TableHead className="px-4">Plan</TableHead>
                  <TableHead className="px-4">Amount</TableHead>
                  <TableHead className="px-4">Transaction ID</TableHead>
                  <TableHead className="px-4">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="max-w-48 px-4 py-3 align-top whitespace-normal">
                      <div className="flex min-w-0 items-start gap-2">
                        <span
                          aria-hidden
                          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary"
                        >
                          {initialsOf(txn.userName || txn.userEmail || "U")}
                        </span>
                        <p className="truncate text-sm font-medium text-foreground">
                          {txn.userName || "Unnamed user"}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell className="w-44 max-w-44 px-4 py-3 align-top text-xs break-all whitespace-normal text-muted-foreground">
                      {txn.userEmail || "—"}
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top">
                      <RoleBadge role={txn.userRole} />
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top whitespace-normal">
                      <p className="text-sm font-medium text-foreground">
                        {txn.planName}
                      </p>
                      {txn.paymentStatus !== "paid" ? (
                        <Badge
                          variant="outline"
                          className="mt-1 h-5 rounded-full border-amber-500/40 px-2 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300"
                        >
                          {statusLabel(txn.paymentStatus)}
                        </Badge>
                      ) : null}
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top text-sm font-semibold whitespace-nowrap text-foreground">
                      {formatUsd(txn.amount, txn.currency)}
                    </TableCell>

                    <TableCell className="max-w-52 px-4 py-3 align-top">
                      <span
                        title={transactionIdOf(txn)}
                        className="block font-mono text-xs break-all text-muted-foreground"
                      >
                        {transactionIdOf(txn)}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3 align-top text-sm whitespace-nowrap text-muted-foreground">
                      {formatDate(txn.paidAt ?? txn.createdAt) ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile / tablet cards */}
          <ul className="grid min-w-0 gap-3 lg:hidden">
            {transactions.map((txn) => (
              <li
                key={txn.id}
                className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm"
              >
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      aria-hidden
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                    >
                      {initialsOf(txn.userName || txn.userEmail || "U")}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold break-words text-foreground">
                        {txn.userName || "Unnamed user"}
                      </p>
                      <p className="break-all text-xs text-muted-foreground">
                        {txn.userEmail || "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <RoleBadge role={txn.userRole} />
                    <span className="text-sm font-semibold text-foreground">
                      {formatUsd(txn.amount, txn.currency)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {txn.planName}
                  </span>
                  {txn.paymentStatus !== "paid" ? (
                    <Badge
                      variant="outline"
                      className="h-5 rounded-full border-amber-500/40 px-2 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300"
                    >
                      {statusLabel(txn.paymentStatus)}
                    </Badge>
                  ) : null}
                  <span className="flex items-center gap-1.5">
                    <CalendarDays aria-hidden className="size-3.5 shrink-0" />
                    {formatDate(txn.paidAt ?? txn.createdAt) ?? "—"}
                  </span>
                </div>

                <div className="min-w-0 rounded-xl border border-border/60 bg-background/60 px-3 py-2">
                  <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                    Transaction ID
                  </p>
                  <p className="mt-0.5 font-mono text-xs break-all text-foreground">
                    {transactionIdOf(txn)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
