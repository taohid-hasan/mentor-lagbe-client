"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Loader2, RotateCcw, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { DashboardPageSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ImageUploader } from "@/components/shared/image-uploader";
import { PlanBadge } from "@/components/shared/plan-badge";
import { RoleBadge } from "@/components/shared/role-badge";
import { VerifiedBadge } from "@/components/shared/verified-badge";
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
import { updateProfile } from "@/lib/users";
import { profileSchema, type ProfileValues } from "@/lib/validations/profile";

function valuesFromUser(user: {
  name: string;
  phone?: string;
  bio?: string;
  image?: string | null;
}): ProfileValues {
  return {
    name: user.name ?? "",
    phone: user.phone ?? "",
    bio: user.bio ?? "",
    image: user.image ?? "",
  };
}

/**
 * `/dashboard/profile` form: photo, name, phone and bio for every role.
 * The photo uploads to ImgBB (or a pasted URL) and everything saves through
 * `PATCH /users/me`; the session is refetched so the navbar/sidebar update.
 */
export function ProfileForm() {
  const { user, refetch } = useAuth();
  const [uploading, setUploading] = useState(false);

  const [baseline, setBaseline] = useState<ProfileValues>(() =>
    valuesFromUser(user ?? { name: "", phone: "", bio: "", image: null })
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: baseline,
    mode: "onTouched",
  });

  const image = useWatch({ control, name: "image" }) ?? "";
  const bioLength = useWatch({ control, name: "bio" })?.length ?? 0;
  const busy = isSubmitting || uploading;

  if (!user) return <DashboardPageSkeleton />;

  const onSubmit = handleSubmit(async (values) => {
    const payload: ProfileValues = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      bio: values.bio.trim(),
      image: values.image.trim(),
    };

    try {
      const saved = await updateProfile(payload);
      const savedValues = valuesFromUser(saved);

      setBaseline(savedValues);
      reset(savedValues);

      toast.success("Profile updated", {
        description: "Your details are now visible across MentorLagbe.",
      });

      await refetch().catch(() => {});
    } catch (error) {
      const message = getErrorMessage(error, "We couldn't save your profile.");
      setError("root", { message });
      toast.error("Couldn't save profile", { description: message });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="This is how tutors and students see you. Keep your photo and contact details up to date."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              className="h-10 gap-1.5 rounded-full px-4"
              onClick={() => reset(baseline)}
              disabled={!isDirty || busy}
            >
              <RotateCcw />
              Discard
            </Button>
            <Button
              type="submit"
              className="h-10 gap-1.5 rounded-full px-5"
              disabled={busy}
            >
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="photo-heading"
          className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm lg:col-span-1"
        >
          <h2
            id="photo-heading"
            className="font-heading text-base font-semibold text-foreground"
          >
            Profile photo
          </h2>

          <div className="mt-4">
            <ImageUploader
              label="Your photo"
              value={image}
              onChange={(url) =>
                setValue("image", url, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              onUploadingChange={setUploading}
              disabled={isSubmitting}
              description={`A square photo works best. JPG, PNG, WebP or GIF up to 5 MB.`}
            />
            <FieldError errors={[errors.image]} className="mt-2" />
          </div>

          <div className="mt-5 border-t border-border/60 pt-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <RoleBadge role={user.role} />
              <PlanBadge plan={user.plan} />
              {user.role === "tutor" && user.plan === "pro" ? (
                <VerifiedBadge />
              ) : null}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Your photo appears in the navbar, the dashboard sidebar and on your
              tuition cards.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="details-heading"
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm lg:col-span-2"
        >
          <h2
            id="details-heading"
            className="font-heading text-base font-semibold text-foreground"
          >
            Personal details
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Your email is used to sign in and can&apos;t be changed here.
          </p>

          <FieldGroup className="mt-4 gap-5">
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
              <Input
                id="profile-name"
                autoComplete="name"
                placeholder="e.g. Ayesha Rahman"
                className="h-10"
                disabled={busy}
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              <FieldError errors={[errors.name]} />
            </Field>

            <Field>
              <FieldLabel htmlFor="profile-email">Email</FieldLabel>
              <Input
                id="profile-email"
                type="email"
                value={user.email}
                readOnly
                disabled
                className="h-10"
              />
              <FieldDescription>
                Contact support if you need to change your sign-in email.
              </FieldDescription>
            </Field>

            <Field data-invalid={Boolean(errors.phone)}>
              <FieldLabel htmlFor="profile-phone">Phone number</FieldLabel>
              <Input
                id="profile-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                className="h-10"
                disabled={busy}
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
              <FieldDescription>
                Shared with accepted students/tutors so they can reach you.
              </FieldDescription>
              <FieldError errors={[errors.phone]} />
            </Field>

            <Field data-invalid={Boolean(errors.bio)}>
              <FieldLabel htmlFor="profile-bio">
                Bio{" "}
                <span className="font-normal text-muted-foreground">
                  ({bioLength}/500)
                </span>
              </FieldLabel>
              <Textarea
                id="profile-bio"
                rows={5}
                maxLength={500}
                placeholder="A short introduction — subjects you teach, your background or what you're looking for."
                disabled={busy}
                aria-invalid={Boolean(errors.bio)}
                {...register("bio")}
              />
              <FieldError errors={[errors.bio]} />
            </Field>

            <FieldError errors={[errors.root]} />
          </FieldGroup>
        </section>
      </div>

      <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck aria-hidden className="mt-0.5 size-3.5 shrink-0 text-primary" />
        Only your name, photo and bio are public. Phone numbers are shared after
        an application is accepted.
      </p>
    </form>
  );
}
