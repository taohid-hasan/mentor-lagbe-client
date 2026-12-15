"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  ChevronDown,
  Info,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage } from "@/lib/api";
import { FALLBACK_CLASS_LEVELS, FALLBACK_SUBJECTS } from "@/lib/tuitions";
import {
  FREE_PLAN_TUITION_LIMIT,
  createTuition,
  getTutorTuitions,
  isPlanLimitError,
} from "@/lib/tutor";
import {
  DAYS_PER_WEEK_OPTIONS,
  TUITION_MODES,
  postTuitionSchema,
  type PostTuitionValues,
} from "@/lib/validations/tuition";
import { cn } from "@/lib/utils";

const FORM_DEFAULTS: PostTuitionValues = {
  title: "",
  subject: "",
  classLevel: "",
  mode: "Online",
  location: "",
  monthlyFee: "",
  daysPerWeek: "3",
  description: "",
  bannerImage: "",
};

function StyledSelect({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-10 w-full appearance-none rounded-lg border border-input bg-background pr-8 pl-2.5 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30",
          className
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

/**
 * `/dashboard/tutor/post-tuition` form.
 *
 * Validates with RHF + zod, uploads the banner through ImgBB (or a pasted
 * URL), creates the tuition (`POST /tutor/tuitions`, pending approval) and
 * redirects to My tuitions. Free-plan tutors see the 2-post limit warning and
 * an upgrade link once they reach it (and the API's 403 is handled too).
 */
export function PostTuitionForm() {
  const router = useRouter();
  const { user } = useAuth();
  const isPro = user?.plan === "pro";
  const [uploading, setUploading] = useState(false);
  const [posted, setPosted] = useState(false);
  const [postsCount, setPostsCount] = useState<number | null>(null);
  const [usageLoading, setUsageLoading] = useState(true);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PostTuitionValues>({
    resolver: zodResolver(postTuitionSchema),
    defaultValues: FORM_DEFAULTS,
    mode: "onTouched",
  });

  const bannerImage = useWatch({ control, name: "bannerImage" }) ?? "";
  const descriptionLength =
    useWatch({ control, name: "description" })?.length ?? 0;

  // How many posts the tutor already has — drives the Free-plan limit notice.
  useEffect(() => {
    let cancelled = false;

    getTutorTuitions()
      .then((tuitions) => {
        if (!cancelled) setPostsCount(tuitions.length);
      })
      .catch(() => {
        if (!cancelled) setPostsCount(null);
      })
      .finally(() => {
        if (!cancelled) setUsageLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const limitReached =
    !isPro && postsCount !== null && postsCount >= FREE_PLAN_TUITION_LIMIT;
  const busy = isSubmitting || uploading || posted;
  const locked = busy || limitReached;

  const onSubmit = handleSubmit(async (values) => {
    if (limitReached || posted) return;

    try {
      await createTuition({
        title: values.title.trim(),
        subject: values.subject.trim(),
        classLevel: values.classLevel.trim(),
        mode: values.mode,
        location: values.location.trim(),
        monthlyFee: Number(values.monthlyFee),
        daysPerWeek: Number(values.daysPerWeek),
        description: values.description.trim(),
        bannerImage: values.bannerImage.trim(),
      });

      setPosted(true);
      toast.success("Tuition posted", {
        description:
          "It's pending admin approval — track its status in My tuitions.",
      });
      router.push("/dashboard/tutor/tuitions");
    } catch (error) {
      const message = getErrorMessage(error, "We couldn't post your tuition.");
      setError("root", { message });

      if (isPlanLimitError(error)) {
        setPostsCount(FREE_PLAN_TUITION_LIMIT);
        toast.error("Free plan limit reached", { description: message });
      } else {
        toast.error("Couldn't post tuition", { description: message });
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Tutor dashboard"
        title="Post a tuition"
        description="Tell students what you teach, where and when. New posts go live after an admin approves them."
        actions={
          <Button
            variant="outline"
            nativeButton={false}
            className="h-10 rounded-full px-4"
            render={<Link href="/dashboard/tutor" />}
          >
            Back to overview
          </Button>
        }
      />

      {limitReached ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300"
            >
              <TriangleAlert className="size-4" />
            </span>
            <div className="space-y-0.5">
              <p className="font-heading text-sm font-semibold text-foreground">
                Free plan limit reached
              </p>
              <p className="text-sm text-muted-foreground">
                You&apos;ve used {FREE_PLAN_TUITION_LIMIT} of{" "}
                {FREE_PLAN_TUITION_LIMIT} tuition posts on the Free plan.
                Upgrade to Pro for unlimited posts.
              </p>
            </div>
          </div>
          <Button
            nativeButton={false}
            className="h-10 shrink-0 gap-1.5 rounded-full px-4"
            render={<Link href="/pricing" />}
          >
            <Sparkles />
            Upgrade to Pro
          </Button>
        </div>
      ) : !isPro && !usageLoading && postsCount !== null ? (
        <p className="text-xs text-muted-foreground">
          Free plan: {postsCount} of {FREE_PLAN_TUITION_LIMIT} tuition posts
          used.{" "}
          <Link
            href="/pricing"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Upgrade to Pro
          </Link>{" "}
          for unlimited posts.
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <section
            aria-labelledby="details-heading"
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
          >
            <h2
              id="details-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Tuition details
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              This is what students see first when browsing tuitions.
            </p>

            <fieldset disabled={locked} className="mt-4 min-w-0">
              <FieldGroup className="gap-5">
                <Field data-invalid={Boolean(errors.title)}>
                  <FieldLabel htmlFor="tuition-title">Title</FieldLabel>
                  <Input
                    id="tuition-title"
                    placeholder="e.g. Physics for HSC — weekly problem solving"
                    maxLength={150}
                    className="h-10"
                    aria-invalid={Boolean(errors.title)}
                    {...register("title")}
                  />
                  <FieldError errors={[errors.title]} />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.subject)}>
                    <FieldLabel htmlFor="tuition-subject">Subject</FieldLabel>
                    <Input
                      id="tuition-subject"
                      list="tuition-subject-suggestions"
                      placeholder="e.g. Physics"
                      maxLength={80}
                      className="h-10"
                      autoComplete="off"
                      aria-invalid={Boolean(errors.subject)}
                      {...register("subject")}
                    />
                    <datalist id="tuition-subject-suggestions">
                      {FALLBACK_SUBJECTS.map((subject) => (
                        <option key={subject} value={subject} />
                      ))}
                    </datalist>
                    <FieldError errors={[errors.subject]} />
                  </Field>

                  <Field data-invalid={Boolean(errors.classLevel)}>
                    <FieldLabel htmlFor="tuition-class-level">
                      Class level
                    </FieldLabel>
                    <Input
                      id="tuition-class-level"
                      list="tuition-class-suggestions"
                      placeholder="e.g. HSC"
                      maxLength={80}
                      className="h-10"
                      autoComplete="off"
                      aria-invalid={Boolean(errors.classLevel)}
                      {...register("classLevel")}
                    />
                    <datalist id="tuition-class-suggestions">
                      {FALLBACK_CLASS_LEVELS.map((level) => (
                        <option key={level} value={level} />
                      ))}
                    </datalist>
                    <FieldError errors={[errors.classLevel]} />
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.mode)}>
                    <FieldLabel htmlFor="tuition-mode">Mode</FieldLabel>
                    <StyledSelect
                      id="tuition-mode"
                      aria-invalid={Boolean(errors.mode)}
                      {...register("mode")}
                    >
                      {TUITION_MODES.map((mode) => (
                        <option key={mode} value={mode}>
                          {mode}
                        </option>
                      ))}
                    </StyledSelect>
                    <FieldDescription>
                      Choose how you want to teach.
                    </FieldDescription>
                    <FieldError errors={[errors.mode]} />
                  </Field>

                  <Field data-invalid={Boolean(errors.location)}>
                    <FieldLabel htmlFor="tuition-location">Location</FieldLabel>
                    <Input
                      id="tuition-location"
                      placeholder="e.g. Dhanmondi, Dhaka"
                      maxLength={150}
                      className="h-10"
                      autoComplete="off"
                      aria-invalid={Boolean(errors.location)}
                      {...register("location")}
                    />
                    <FieldError errors={[errors.location]} />
                  </Field>
                </div>
              </FieldGroup>
            </fieldset>
          </section>

          <section
            aria-labelledby="description-heading"
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
          >
            <h2
              id="description-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Description
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Mention your teaching style, topics covered and what students
              should bring.
            </p>

            <fieldset disabled={locked} className="mt-4 min-w-0">
              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel htmlFor="tuition-description">
                  About this tuition{" "}
                  <span className="font-normal text-muted-foreground">
                    ({descriptionLength}/2000)
                  </span>
                </FieldLabel>
                <Textarea
                  id="tuition-description"
                  rows={6}
                  maxLength={2000}
                  placeholder="e.g. Weekly HSC Physics sessions focused on problem solving, past papers and exam technique."
                  aria-invalid={Boolean(errors.description)}
                  {...register("description")}
                />
                <FieldError errors={[errors.description]} />
              </Field>
            </fieldset>
          </section>

          <section
            aria-labelledby="banner-heading"
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
          >
            <h2
              id="banner-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Banner image
            </h2>
            <p className="mt-1 mb-4 text-xs text-muted-foreground">
              Optional, but tuitions with a banner stand out in the browse
              grid.
            </p>

            <ImageUploader
              label="Tuition banner"
              aspect="wide"
              value={bannerImage}
              onChange={(url) =>
                setValue("bannerImage", url, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              onUploadingChange={setUploading}
              disabled={locked}
              description="JPG, PNG, WebP or GIF up to 5 MB · wide (16:7) works best."
            />
            <FieldError errors={[errors.bannerImage]} className="mt-2" />
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <section
            aria-labelledby="schedule-heading"
            className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
          >
            <h2
              id="schedule-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Schedule &amp; fee
            </h2>

            <fieldset disabled={locked} className="mt-4 min-w-0">
              <FieldGroup className="gap-5">
                <Field data-invalid={Boolean(errors.monthlyFee)}>
                  <FieldLabel htmlFor="tuition-fee">
                    Monthly fee (৳)
                  </FieldLabel>
                  <Input
                    id="tuition-fee"
                    type="number"
                    inputMode="decimal"
                    min={1}
                    step="any"
                    placeholder="e.g. 4500"
                    className="h-10"
                    aria-invalid={Boolean(errors.monthlyFee)}
                    {...register("monthlyFee")}
                  />
                  <FieldDescription>
                    Shown to students as ৳amount /month.
                  </FieldDescription>
                  <FieldError errors={[errors.monthlyFee]} />
                </Field>

                <Field data-invalid={Boolean(errors.daysPerWeek)}>
                  <FieldLabel htmlFor="tuition-days">Days per week</FieldLabel>
                  <StyledSelect
                    id="tuition-days"
                    aria-invalid={Boolean(errors.daysPerWeek)}
                    {...register("daysPerWeek")}
                  >
                    {DAYS_PER_WEEK_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </StyledSelect>
                  <FieldError errors={[errors.daysPerWeek]} />
                </Field>
              </FieldGroup>
            </fieldset>
          </section>

          <p className="flex items-start gap-1.5 px-1 text-xs text-muted-foreground">
            <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-primary" />
            Posts stay pending until an admin reviews them. Once approved and
            active, they appear in the public browse pages.
          </p>
        </div>
      </div>

      <FieldError errors={[errors.root]} />

      <div className="flex flex-col-reverse gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          By posting, you confirm the details above are accurate.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-1.5 rounded-full px-4"
            onClick={() => reset(FORM_DEFAULTS)}
            disabled={!isDirty || locked}
          >
            <RotateCcw />
            Discard
          </Button>
          <Button
            type="submit"
            className="h-10 gap-1.5 rounded-full px-5"
            disabled={locked}
          >
            {isSubmitting || posted ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Send />
            )}
            {posted
              ? "Posted — redirecting…"
              : isSubmitting
                ? "Posting…"
                : "Post tuition"}
          </Button>
        </div>
      </div>
    </form>
  );
}
