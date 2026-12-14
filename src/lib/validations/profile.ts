import { z } from "zod";

/**
 * Profile form schema. Mirrors the server's PATCH /users/me rules (name ≤100,
 * phone ≤30, bio ≤500, image = http(s) URL ≤1000) so users get inline errors
 * before the request.
 */
export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name")
    .max(100, "Name must be 100 characters or fewer"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone must be 30 characters or fewer"),
  bio: z
    .string()
    .trim()
    .max(500, "Bio must be 500 characters or fewer"),
  image: z
    .string()
    .trim()
    .max(1000, "Image URL is too long")
    .refine(
      (value) => !value || /^https?:\/\/.+/.test(value),
      "Enter a full image URL starting with http:// or https://"
    ),
});

export type ProfileValues = z.infer<typeof profileSchema>;
