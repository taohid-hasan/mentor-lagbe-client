"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { BookOpen, GraduationCap, Loader2 } from "lucide-react";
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
import { clearJwtCache, getErrorMessage } from "@/lib/api";
import { dashboardPathFor } from "@/lib/dashboard";
import { signUpSchema, type SignUpValues } from "@/lib/validations/auth";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = [
  {
    value: "student",
    title: "Student",
    description: "I'm looking for a tutor",
    Icon: BookOpen,
  },
  {
    value: "tutor",
    title: "Tutor",
    description: "I want to teach students",
    Icon: GraduationCap,
  },
] as const;

export function SignUpForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "", role: "student" },
    mode: "onTouched",
  });

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      role: values.role,
    };

    try {
      const { error } = await authClient.signUp.email(payload);

      if (error) {
        throw new Error(error.message || "We couldn't create your account.");
      }

      // New session with a new role → make sure the next API call mints a
      // fresh JWT instead of reusing an anonymous one.
      clearJwtCache();

      toast.success("Account created", {
        description: `Welcome to MentorLagbe, ${payload.name.split(" ")[0]}!`,
      });

      router.push(dashboardPathFor(values.role));
      router.refresh();
    } catch (error) {
      const message = getErrorMessage(
        error,
        "We couldn't create your account. Please try again."
      );

      setError("root", { message });
      toast.error("Sign up failed", { description: message });
    }
  });

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Join MentorLagbe to post tuitions, apply to tutors and manage everything
          in one dashboard.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate>
        <FieldGroup className="gap-5">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input
              id="name"
              autoComplete="name"
              placeholder="e.g. Taohid Hasan"
              className="h-10"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>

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
                autoComplete="new-password"
                placeholder="At least 6 characters"
                className="h-10 pr-10"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-lg text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password ? (
              <FieldError errors={[errors.password]} />
            ) : (
              <FieldDescription>
                Use 6+ characters. Mixed case and numbers are recommended.
              </FieldDescription>
            )}
          </Field>

          <Field data-invalid={Boolean(errors.role)}>
            <FieldLabel>I&apos;m joining as</FieldLabel>
            <div
              role="radiogroup"
              aria-label="Choose your role"
              className="grid grid-cols-2 gap-3"
            >
              {ROLE_OPTIONS.map(({ value, title, description, Icon }) => (
                <label
                  key={value}
                  className={cn(
                    "relative flex cursor-pointer flex-col gap-1.5 rounded-xl border border-border p-3.5 transition-colors",
                    "hover:bg-muted/60 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60",
                    "has-[:checked]:border-primary has-[:checked]:bg-primary/5",
                    "has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50 has-[:focus-visible]:outline-none"
                  )}
                >
                  <input
                    type="radio"
                    value={value}
                    className="sr-only"
                    disabled={isSubmitting}
                    {...register("role")}
                  />
                  <span className="flex items-center gap-2">
                    <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4" />
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {title}
                    </span>
                  </span>
                  <span className="text-xs leading-snug text-muted-foreground">
                    {description}
                  </span>
                </label>
              ))}
            </div>
            <FieldError errors={[errors.role]} />
          </Field>

          <FieldError errors={[errors.root]} />

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full text-sm"
            disabled={isSubmitting}
          >
            {isSubmitting ? <Loader2 className="animate-spin" /> : null}
            {isSubmitting ? "Creating account…" : "Create account"}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>

      <p className="text-xs leading-relaxed text-muted-foreground">
        By creating an account you agree to MentorLagbe&apos;s fair-use
        guidelines. Student accounts can apply to tuitions and save bookmarks;
        tutor accounts can post tuitions and manage applicants.
      </p>
    </div>
  );
}
