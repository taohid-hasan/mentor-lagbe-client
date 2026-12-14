"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/hooks/use-auth";
import { clearJwtCache, getErrorMessage } from "@/lib/api";
import { dashboardPathFor, safeRedirectPath } from "@/lib/dashboard";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo-accounts";
import { signInSchema, type SignInValues } from "@/lib/validations/auth";
import { cn } from "@/lib/utils";
import type { Role, User } from "@/types";

export function SignInForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [filledRole, setFilledRole] = useState<Role | null>(null);

  const { user, isPending } = useAuth();
  const initialUser = useRef<User | null | undefined>(undefined);

  // Already signed in when the page opens? Go straight to the dashboard.
  // Only runs once per mount, so the post-sign-in redirect below wins.
  useEffect(() => {
    if (isPending) return;
    if (initialUser.current === undefined) {
      initialUser.current = user;
      if (user) router.replace(dashboardPathFor(user.role));
    }
  }, [isPending, user, router]);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        rememberMe: true,
      });

      if (error) {
        throw new Error(error.message || "Invalid email or password.");
      }

      clearJwtCache();

      const requested =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect")
          : null;

      const target =
        safeRedirectPath(requested) ??
        dashboardPathFor((data?.user?.role as Role | undefined) ?? null);

      toast.success("Signed in", {
        description: "Welcome back to MentorLagbe!",
      });

      router.replace(target);
      router.refresh();
    } catch (error) {
      const message = getErrorMessage(error, "Invalid email or password.");

      setError("root", { message });
      toast.error("Sign in failed", { description: message });
    }
  });

  const fillDemo = (role: Role, email: string) => {
    setValue("email", email, { shouldValidate: true, shouldDirty: true });
    setValue("password", DEMO_PASSWORD, { shouldValidate: true, shouldDirty: true });
    clearErrors("root");
    setFilledRole(role);
  };

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Welcome back
        </h1>
        <p className="text-sm text-muted-foreground">
          Sign in to manage your tuitions, applications and bookmarks.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate>
        <FieldGroup className="gap-5">
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-10"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>

          <Field data-invalid={Boolean(errors.password)}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Your password"
                className="h-10 pr-14"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center rounded-r-lg text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password ? <FieldError errors={[errors.password]} /> : null}
          </Field>

          <FieldError errors={[errors.root]} />

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full text-sm"
            disabled={isSubmitting}
          >
            {isSubmitting ? <Loader2 className="animate-spin" /> : null}
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
        </FieldGroup>
      </form>

      {/* Demo quick-fill */}
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            <Sparkles className="size-3.5" />
            Demo accounts
          </p>
          <span className="text-[10px] text-muted-foreground">
            password: {DEMO_PASSWORD}
          </span>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.role}
              type="button"
              onClick={() => fillDemo(account.role, account.email)}
              aria-label={`Fill ${account.label} demo credentials`}
              className={cn(
                "min-w-0 rounded-lg border border-border bg-background p-2 text-left transition-colors outline-none",
                "hover:border-primary/40 hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring/50",
                filledRole === account.role && "border-primary/50 bg-primary/5"
              )}
            >
              <span className="block text-xs font-semibold">
                {account.label}
              </span>
              <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                {account.email}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        New to MentorLagbe?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>

      <FieldDescription className="text-xs">
        Student, tutor and admin accounts share the same sign-in form — your role
        decides what the dashboard shows.
      </FieldDescription>
    </div>
  );
}
