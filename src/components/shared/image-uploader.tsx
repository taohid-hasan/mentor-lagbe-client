"use client";

import { useId, useRef, useState } from "react";
import {
  ImageIcon,
  Loader2,
  Link2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  IMAGE_ACCEPT,
  IMAGE_MAX_SIZE_MB,
  ImageUploadError,
  isImageUploadConfigured,
  uploadImageToImgBB,
  validateImageFile,
} from "@/lib/imgbb";
import { cn } from "@/lib/utils";

type ImageUploaderProps = {
  /** Current image URL (uploaded or pasted). */
  value: string;
  onChange: (url: string) => void;
  label: string;
  description?: string;
  /** Square avatar preview or a wide banner preview. */
  aspect?: "square" | "wide";
  maxSizeMB?: number;
  /** Allow pasting an image URL instead of uploading (default `true`). */
  allowUrlFallback?: boolean;
  disabled?: boolean;
  className?: string;
  /** Lets the parent form disable Save while a file is in flight. */
  onUploadingChange?: (uploading: boolean) => void;
};

/**
 * Image picker used for profile photos and tuition banners.
 *
 * - Uploads to ImgBB with an inline progress bar.
 * - Validates type + size before spending bandwidth.
 * - Falls back to pasting an image URL (also used when no ImgBB key is set).
 */
export function ImageUploader({
  value,
  onChange,
  label,
  description,
  aspect = "square",
  maxSizeMB = IMAGE_MAX_SIZE_MB,
  allowUrlFallback = true,
  disabled = false,
  className,
  onUploadingChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const urlInputId = useId();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [urlDraft, setUrlDraft] = useState(value);

  const uploadConfigured = isImageUploadConfigured();
  const busy = uploading || disabled;
  const maxBytes = maxSizeMB * 1024 * 1024;

  function fail(message: string, uploadError?: unknown) {
    setError(message);
    toast.error("Couldn't use that image", { description: message });

    if (uploadError instanceof ImageUploadError && uploadError.code === "not-configured") {
      setShowUrl(true);
    }
  }

  async function handleFile(file: File) {
    if (busy) return;

    const invalid = validateImageFile(file, maxBytes);
    if (invalid) {
      fail(invalid.message, invalid);
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(0);
    onUploadingChange?.(true);

    try {
      const url = await uploadImageToImgBB(file, {
        onProgress: setProgress,
        name: file.name.replace(/\.[^.]+$/, "").slice(0, 40),
      });

      onChange(url);
      setUrlDraft(url);
      toast.success("Image uploaded", {
        description: "Press Save to apply it to your profile.",
      });
    } catch (uploadError) {
      fail(
        uploadError instanceof Error
          ? uploadError.message
          : "The image couldn't be uploaded.",
        uploadError
      );
    } finally {
      setUploading(false);
      setProgress(0);
      onUploadingChange?.(false);

      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void handleFile(file);
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  function removeImage() {
    setError(null);
    onChange("");
    setUrlDraft("");
  }

  function applyUrl() {
    const url = urlDraft.trim();

    if (!url) {
      setError("Paste an image URL first.");
      return;
    }

    if (url.length > 1000 || !/^https?:\/\/.+/.test(url)) {
      setError("Enter a full image URL starting with http:// or https://.");
      return;
    }

    setError(null);
    onChange(url);
    setShowUrl(false);
    toast.success("Image URL added", {
      description: "Press Save to apply it to your profile.",
    });
  }

  return (
    <div
      data-slot="image-uploader"
      aria-busy={uploading}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {uploading ? (
          <span className="text-[11px] text-muted-foreground">
            Uploading… {progress}%
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          onDragOver={(event) => {
            if (busy) return;
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "relative shrink-0 overflow-hidden border bg-muted/40",
            aspect === "square"
              ? "size-28 rounded-full"
              : "aspect-[16/7] w-full rounded-xl sm:w-72",
            dragging ? "border-primary ring-3 ring-ring/30" : "border-border/70"
          )}
        >
          {value ? (
            // Arbitrary user URLs can't go through the Next.js image optimizer.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={`${label} preview`}
              className="size-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
              <ImageIcon aria-hidden className="size-6" />
              <span className="text-[10px] font-medium tracking-wide uppercase">
                No image
              </span>
            </div>
          )}

          {uploading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Loader2 aria-hidden className="size-5 animate-spin text-primary" />
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-9 gap-1.5 rounded-full px-3"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              {uploading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <UploadCloud />
              )}
              {uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
            </Button>

            {value ? (
              <Button
                type="button"
                variant="ghost"
                className="h-9 gap-1.5 rounded-full px-3 text-muted-foreground"
                onClick={removeImage}
                disabled={busy}
              >
                <Trash2 />
                Remove
              </Button>
            ) : null}

            {allowUrlFallback ? (
              <Button
                type="button"
                variant="ghost"
                className="h-9 gap-1.5 rounded-full px-3 text-muted-foreground"
                onClick={() => {
                  setUrlDraft(value);
                  setShowUrl((open) => !open);
                }}
                disabled={busy}
                aria-expanded={showUrl}
              >
                <Link2 />
                {showUrl ? "Hide URL" : "Use image URL"}
              </Button>
            ) : null}
          </div>

          <p className="text-xs text-muted-foreground">
            {description ??
              `JPG, PNG, WebP or GIF · up to ${maxSizeMB} MB. Drag a file onto the preview to upload.`}
          </p>

          {!uploadConfigured ? (
            <p className="text-xs text-muted-foreground">
              Uploads are disabled in this environment — paste an image URL instead.
            </p>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        onChange={onFileChange}
        disabled={busy}
        tabIndex={-1}
      />

      {uploading ? (
        <Progress value={progress} max={100} className="max-w-sm" />
      ) : null}

      {showUrl && allowUrlFallback ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor={urlInputId} className="sr-only">
            Image URL
          </label>
          <Input
            id={urlInputId}
            value={urlDraft}
            onChange={(event) => setUrlDraft(event.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="h-10 sm:max-w-sm"
            disabled={busy}
            inputMode="url"
            autoComplete="off"
          />
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-full px-4"
            onClick={applyUrl}
            disabled={busy || !urlDraft.trim()}
          >
            Use URL
          </Button>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
