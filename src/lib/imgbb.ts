/**
 * ImgBB upload helper (profile photos, tuition banners).
 *
 * The browser posts the file straight to ImgBB with the public key from
 * `NEXT_PUBLIC_IMGBB_KEY` (read from `.env.local`, never committed). Uploads use
 * `XMLHttpRequest` instead of `fetch` so the UI can show real progress.
 */

const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";

/** Default client-side limit; ImgBB itself accepts much larger files. */
export const IMAGE_MAX_SIZE_MB = 5;
export const IMAGE_MAX_SIZE_BYTES = IMAGE_MAX_SIZE_MB * 1024 * 1024;

/** MIME types every browser can preview and ImgBB accepts. */
export const IMAGE_ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

/** Ready-made `accept` attribute for `<input type="file" />`. */
export const IMAGE_ACCEPT = IMAGE_ACCEPTED_TYPES.join(",");

export type ImageUploadErrorCode =
  | "not-configured"
  | "invalid-file"
  | "network"
  | "upload-failed";

export class ImageUploadError extends Error {
  readonly code: ImageUploadErrorCode;

  constructor(message: string, code: ImageUploadErrorCode) {
    super(message);
    this.name = "ImageUploadError";
    this.code = code;
  }
}

/** `false` when the deployment has no ImgBB key — the URL fallback still works. */
export function isImageUploadConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_IMGBB_KEY?.trim());
}

/**
 * Client-side checks before spending an upload: type, emptiness and size.
 * Returns an error to show, or `null` when the file is fine.
 */
export function validateImageFile(
  file: File,
  maxBytes: number = IMAGE_MAX_SIZE_BYTES
): ImageUploadError | null {
  if (!IMAGE_ACCEPTED_TYPES.includes(file.type as (typeof IMAGE_ACCEPTED_TYPES)[number])) {
    return new ImageUploadError(
      "Choose a JPG, PNG, WebP or GIF image.",
      "invalid-file"
    );
  }

  if (file.size <= 0) {
    return new ImageUploadError("That file looks empty. Pick another image.", "invalid-file");
  }

  if (file.size > maxBytes) {
    const limit = Math.max(1, Math.round(maxBytes / (1024 * 1024)));
    return new ImageUploadError(
      `Image is too large. The limit is ${limit} MB.`,
      "invalid-file"
    );
  }

  return null;
}

export type UploadImageOptions = {
  /** 0–100, called while the bytes are sent. */
  onProgress?: (percent: number) => void;
  /** Optional display name stored by ImgBB. */
  name?: string;
  signal?: AbortSignal;
};

type ImgBBResponse = {
  success?: boolean;
  data?: {
    display_url?: string;
    url?: string;
    image?: { url?: string };
  };
  error?: { message?: string; code?: number };
};

function parseResponse(text: string): ImgBBResponse | null {
  try {
    return JSON.parse(text) as ImgBBResponse;
  } catch {
    return null;
  }
}

/**
 * Upload one image and resolve with the direct image URL (`i.ibb.co/...`).
 * Rejects with {@link ImageUploadError} on validation/network/API failures.
 */
export function uploadImageToImgBB(
  file: File,
  { onProgress, name, signal }: UploadImageOptions = {}
): Promise<string> {
  return new Promise((resolve, reject) => {
    const key = process.env.NEXT_PUBLIC_IMGBB_KEY?.trim();

    if (!key) {
      reject(
        new ImageUploadError(
          "Image uploads aren't configured yet. Paste an image URL instead.",
          "not-configured"
        )
      );
      return;
    }

    const invalid = validateImageFile(file);
    if (invalid) {
      reject(invalid);
      return;
    }

    if (signal?.aborted) {
      reject(new ImageUploadError("Upload cancelled.", "upload-failed"));
      return;
    }

    const form = new FormData();
    form.append("image", file);

    const uploadName = name?.trim().slice(0, 80);
    if (uploadName) form.append("name", uploadName);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${IMGBB_UPLOAD_URL}?key=${encodeURIComponent(key)}`);

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || !onProgress) return;
      onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
    };

    xhr.onload = () => {
      onProgress?.(100);

      const payload = parseResponse(xhr.responseText ?? "");

      if (xhr.status >= 200 && xhr.status < 300) {
        const url =
          payload?.data?.display_url ??
          payload?.data?.image?.url ??
          payload?.data?.url;

        if (payload?.success && url) {
          resolve(url);
          return;
        }

        reject(
          new ImageUploadError(
            payload?.error?.message || "ImgBB couldn't store that image.",
            "upload-failed"
          )
        );
        return;
      }

      reject(
        new ImageUploadError(
          payload?.error?.message ||
            `Image upload failed (ImgBB responded ${xhr.status}).`,
          "upload-failed"
        )
      );
    };

    xhr.onerror = () => {
      reject(
        new ImageUploadError(
          "Couldn't reach ImgBB. Check your connection and try again.",
          "network"
        )
      );
    };

    xhr.ontimeout = () => {
      reject(new ImageUploadError("The upload timed out. Please try again.", "network"));
    };

    xhr.onabort = () => {
      reject(new ImageUploadError("Upload cancelled.", "upload-failed"));
    };

    signal?.addEventListener("abort", () => xhr.abort(), { once: true });

    xhr.send(form);
  });
}
