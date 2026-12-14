"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Info,
  Loader2,
  Send,
} from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  applyToTuition,
  getStudentApplications,
  isDuplicateApplicationError,
} from "@/lib/applications";
import { api, getErrorMessage, isApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

const applySchema = z.object({
  studentPhone: z
    .string()
    .trim()
    .min(6, "Enter a phone number we can reach you on")
    .max(30, "Phone must be 30 characters or fewer"),
  preferredSchedule: z
    .string()
    .trim()
    .min(3, "Tell the tutor when you're available")
    .max(150, "Keep the schedule under 150 characters"),
  studentNote: z
    .string()
    .trim()
    .max(1000, "Note must be 1000 characters or fewer")
    .optional(),
});

type ApplyValues = z.infer<typeof applySchema>;

type TuitionApplyPanelProps = {
  tuitionId: string;
  tuitionTitle: string;
};

/**
 * Sidebar action card for a tuition.
 *
 * Only student accounts can apply; tutors/admins/signed-out visitors get an
 * explicit notice instead of a dead button. A student who already applied
 * (including a 409 from the API) sees a disabled "Application sent" state.
 */
export function TuitionApplyPanel({ tuitionId, tuitionTitle }: TuitionApplyPanelProps) {
  const { user, role } = useAuth();
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<boolean | null>(null);
  const [saved, setSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);

  const isStudent = role === "student";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplyValues>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      studentPhone: user?.phone ?? "",
      preferredSchedule: "",
      studentNote: "",
    },
    mode: "onTouched",
  });

  // Has this student already applied? Failures stay silent (the submit path
  // still reports real errors via toast).
  useEffect(() => {
    if (!isStudent) return;

    let cancelled = false;

    getStudentApplications()
      .then((applications) => {
        if (cancelled) return;
        setApplied(applications.some((application) => application.tuitionId === tuitionId));
      })
      .catch(() => {
        if (!cancelled) setApplied(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isStudent, tuitionId]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await applyToTuition({
        tuitionId,
        studentPhone: values.studentPhone,
        preferredSchedule: values.preferredSchedule,
        studentNote: values.studentNote?.trim() || undefined,
      });

      setApplied(true);
      setOpen(false);
      toast.success("Application sent", {
        description: "The tutor will review it and update the status in your dashboard.",
      });
    } catch (error) {
      if (isDuplicateApplicationError(error)) {
        setApplied(true);
        setOpen(false);
        toast.info("You already applied", {
          description: "Your earlier application is still with the tutor.",
        });
        return;
      }

      const message = getErrorMessage(error, "Couldn't send your application.");
      setError("root", { message });
      toast.error("Application failed", { description: message });
    }
  });

  const toggleBookmark = async () => {
    if (savingBookmark) return;

    const next = !saved;
    setSavingBookmark(true);
    setSaved(next);

    try {
      if (next) await api.post(`/student/bookmarks/${tuitionId}`);
      else await api.delete(`/student/bookmarks/${tuitionId}`);

      toast.success(next ? "Saved to bookmarks" : "Removed from bookmarks");
    } catch (error) {
      setSaved(!next);

      if (isApiError(error) && error.status === 404) {
        toast.info("Bookmarks are coming soon", {
          description: "Saving tuitions will be enabled in a later update.",
        });
      } else {
        toast.error("Couldn't update bookmarks", {
          description: getErrorMessage(error, "Please try again."),
        });
      }
    } finally {
      setSavingBookmark(false);
    }
  };

  return (
    <div className="space-y-4">
      {!user ? (
        <div className="space-y-3 rounded-xl border border-dashed border-border bg-muted/40 p-4">
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            Sign in with a student account to apply for this tuition.
          </p>
          <Link
            href={`/sign-in?redirect=${encodeURIComponent(`/tuitions/${tuitionId}`)}`}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
          >
            Sign in to apply
          </Link>
        </div>
      ) : !isStudent ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/40 p-4 text-xs text-muted-foreground">
          <p className="flex items-start gap-2">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            {role === "tutor"
              ? "Tutor accounts can't apply to tuitions. Manage your own listings and applicants from your dashboard."
              : "Admin accounts review listings — applications are only for student accounts."}
          </p>
        </div>
      ) : applied ? (
        <div className="space-y-2">
          <Button type="button" className="h-11 w-full rounded-full" disabled>
            <CheckCircle2 />
            Application sent
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">
            Waiting for the tutor&apos;s review — track it in your dashboard.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <Button
            type="button"
            className="h-11 w-full rounded-full"
            onClick={() => setOpen(true)}
            disabled={applied === null}
          >
            {applied === null ? (
              <>
                <Loader2 className="animate-spin" />
                Checking…
              </>
            ) : (
              <>
                <Send />
                Apply for this tuition
              </>
            )}
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">
            Free to apply · the tutor accepts or rejects applicants
          </p>
        </div>
      )}

      {isStudent ? (
        <button
          type="button"
          onClick={toggleBookmark}
          aria-pressed={saved}
          disabled={savingBookmark}
          className={cn(
            "inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-medium transition-colors",
            "hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
            saved && "border-primary/40 text-primary"
          )}
        >
          {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
          {saved ? "Saved" : "Save for later"}
        </button>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Apply for this tuition</DialogTitle>
            <DialogDescription className="line-clamp-2">
              {tuitionTitle}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(errors.studentPhone)}>
                <FieldLabel htmlFor="student-phone">Phone number</FieldLabel>
                <Input
                  id="student-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  className="h-10"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.studentPhone)}
                  {...register("studentPhone")}
                />
                <FieldError errors={[errors.studentPhone]} />
              </Field>

              <Field data-invalid={Boolean(errors.preferredSchedule)}>
                <FieldLabel htmlFor="preferred-schedule">Preferred schedule</FieldLabel>
                <Input
                  id="preferred-schedule"
                  placeholder="Sat–Thu, 6–8 pm"
                  className="h-10"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.preferredSchedule)}
                  {...register("preferredSchedule")}
                />
                <FieldError errors={[errors.preferredSchedule]} />
              </Field>

              <Field data-invalid={Boolean(errors.studentNote)}>
                <FieldLabel htmlFor="student-note">
                  Note to the tutor{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Textarea
                  id="student-note"
                  rows={4}
                  placeholder="Share your current level, goals or anything the tutor should know."
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.studentNote)}
                  {...register("studentNote")}
                />
                <FieldError errors={[errors.studentNote]} />
              </Field>

              <FieldError errors={[errors.root]} />
            </FieldGroup>

            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>
                Cancel
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
                {isSubmitting ? "Sending…" : "Send application"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
