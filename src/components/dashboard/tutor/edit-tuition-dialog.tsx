"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Info, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { StyledSelect } from "@/components/dashboard/tutor/styled-select";
import { ImageUploader } from "@/components/shared/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api";
import { updateTuition } from "@/lib/tutor";
import { FALLBACK_CLASS_LEVELS, FALLBACK_SUBJECTS } from "@/lib/tuitions";
import {
  DAYS_PER_WEEK_OPTIONS,
  TUITION_MODES,
  editTuitionSchema,
  tuitionToFormValues,
  type EditTuitionValues,
} from "@/lib/validations/tuition";
import type { Tuition } from "@/types";

/**
 * Prefilled edit dialog for one of the tutor's tuitions.
 * Reuses the post schema and PATCHes the changed fields with `PATCH /tutor/tuitions/:id`.
 */
export function EditTuitionDialog({
  tuition,
  onClose,
  onSaved,
}: {
  tuition: Tuition;
  onClose: () => void;
  onSaved: (updated: Tuition) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EditTuitionValues>({
    resolver: zodResolver(editTuitionSchema),
    defaultValues: tuitionToFormValues(tuition),
    mode: "onTouched",
  });

  const bannerImage = useWatch({ control, name: "bannerImage" }) ?? "";
  const descriptionLength =
    useWatch({ control, name: "description" })?.length ?? 0;
  const busy = isSubmitting || uploading || saved;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const updated = await updateTuition(tuition._id || tuition.id, {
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

      setSaved(true);
      toast.success("Tuition updated", {
        description: `"${values.title.trim()}" was saved.`,
      });
      onSaved(updated.id ? updated : tuition);
    } catch (reason) {
      const message = getErrorMessage(
        reason,
        "We couldn't save your changes. Please try again."
      );
      setError("root", { message });
      toast.error("Couldn't update tuition", { description: message });
    }
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className="max-h-[92vh] gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <form
          onSubmit={onSubmit}
          noValidate
          className="flex max-h-[92vh] min-w-0 flex-col"
        >
          <DialogHeader className="border-b border-border/60 px-5 py-4 pr-12">
            <DialogTitle>Edit tuition</DialogTitle>
            <DialogDescription>
              Changes are saved immediately. The approval status stays as it is.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <FieldGroup className="gap-5">
              <Field data-invalid={Boolean(errors.title)}>
                <FieldLabel htmlFor="edit-tuition-title">Title</FieldLabel>
                <Input
                  id="edit-tuition-title"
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
                  <FieldLabel htmlFor="edit-tuition-subject">Subject</FieldLabel>
                  <Input
                    id="edit-tuition-subject"
                    list="edit-tuition-subject-suggestions"
                    placeholder="e.g. Physics"
                    maxLength={80}
                    className="h-10"
                    autoComplete="off"
                    aria-invalid={Boolean(errors.subject)}
                    {...register("subject")}
                  />
                  <datalist id="edit-tuition-subject-suggestions">
                    {FALLBACK_SUBJECTS.map((subject) => (
                      <option key={subject} value={subject} />
                    ))}
                  </datalist>
                  <FieldError errors={[errors.subject]} />
                </Field>

                <Field data-invalid={Boolean(errors.classLevel)}>
                  <FieldLabel htmlFor="edit-tuition-class-level">
                    Class level
                  </FieldLabel>
                  <Input
                    id="edit-tuition-class-level"
                    list="edit-tuition-class-suggestions"
                    placeholder="e.g. HSC"
                    maxLength={80}
                    className="h-10"
                    autoComplete="off"
                    aria-invalid={Boolean(errors.classLevel)}
                    {...register("classLevel")}
                  />
                  <datalist id="edit-tuition-class-suggestions">
                    {FALLBACK_CLASS_LEVELS.map((level) => (
                      <option key={level} value={level} />
                    ))}
                  </datalist>
                  <FieldError errors={[errors.classLevel]} />
                </Field>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.mode)}>
                  <FieldLabel htmlFor="edit-tuition-mode">Mode</FieldLabel>
                  <StyledSelect
                    id="edit-tuition-mode"
                    aria-invalid={Boolean(errors.mode)}
                    {...register("mode")}
                  >
                    {TUITION_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </StyledSelect>
                  <FieldError errors={[errors.mode]} />
                </Field>

                <Field data-invalid={Boolean(errors.location)}>
                  <FieldLabel htmlFor="edit-tuition-location">
                    Location
                  </FieldLabel>
                  <Input
                    id="edit-tuition-location"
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

              <div className="grid gap-5 sm:grid-cols-2">
                <Field data-invalid={Boolean(errors.monthlyFee)}>
                  <FieldLabel htmlFor="edit-tuition-fee">
                    Monthly fee (৳)
                  </FieldLabel>
                  <Input
                    id="edit-tuition-fee"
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
                  <FieldLabel htmlFor="edit-tuition-days">
                    Days per week
                  </FieldLabel>
                  <StyledSelect
                    id="edit-tuition-days"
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
              </div>

              <Field data-invalid={Boolean(errors.description)}>
                <FieldLabel htmlFor="edit-tuition-description">
                  Description{" "}
                  <span className="font-normal text-muted-foreground">
                    ({descriptionLength}/2000)
                  </span>
                </FieldLabel>
                <Textarea
                  id="edit-tuition-description"
                  rows={5}
                  maxLength={2000}
                  placeholder="Mention your teaching style, topics covered and what students should bring."
                  aria-invalid={Boolean(errors.description)}
                  {...register("description")}
                />
                <FieldError errors={[errors.description]} />
              </Field>

              <div className="min-w-0">
                <p className="mb-2 text-sm font-medium text-foreground">
                  Banner image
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
                  disabled={busy}
                  description="JPG, PNG, WebP or GIF up to 5 MB · wide (16:7) works best."
                />
                <FieldError
                  errors={[errors.bannerImage]}
                  className="mt-2"
                />
              </div>

              <FieldError errors={[errors.root]} />

              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-primary" />
                Edits don&apos;t change the approval status — an approved
                tuition stays approved.
              </p>
            </FieldGroup>
          </div>

          <DialogFooter className="m-0 rounded-none border-border/60 bg-muted/30 px-5 py-4">
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full px-4"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 gap-1.5 rounded-full px-5"
              disabled={busy}
            >
              {busy ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Save />
              )}
              {saved ? "Saved" : isSubmitting ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
