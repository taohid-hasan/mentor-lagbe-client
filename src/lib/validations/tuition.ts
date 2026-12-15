import { z } from "zod";

/**
 * Post-tuition form schema. Mirrors the server's `POST /tutor/tuitions`
 * rules (title ≤150, subject/classLevel ≤80, location ≤150, description ≤2000,
 * positive monthly fee, 1–7 days/week, Online|Offline, banner = http(s) URL).
 */

export const TUITION_MODES = ["Online", "Offline"] as const;

export const DAYS_PER_WEEK_OPTIONS = [
  { value: "1", label: "1 day / week" },
  { value: "2", label: "2 days / week" },
  { value: "3", label: "3 days / week" },
  { value: "4", label: "4 days / week" },
  { value: "5", label: "5 days / week" },
  { value: "6", label: "6 days / week" },
  { value: "7", label: "7 days / week" },
] as const;

const DAY_VALUES = ["1", "2", "3", "4", "5", "6", "7"] as const;

export const postTuitionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Give your tuition a clear title (at least 5 characters)")
    .max(150, "Title must be 150 characters or fewer"),
  subject: z
    .string()
    .trim()
    .min(2, "Enter a subject")
    .max(80, "Subject must be 80 characters or fewer"),
  classLevel: z
    .string()
    .trim()
    .min(1, "Enter the class level")
    .max(80, "Class level must be 80 characters or fewer"),
  mode: z.enum(TUITION_MODES, { message: "Choose Online or Offline" }),
  location: z
    .string()
    .trim()
    .min(2, "Enter the area or city")
    .max(150, "Location must be 150 characters or fewer"),
  monthlyFee: z
    .string()
    .trim()
    .min(1, "Enter your monthly fee")
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) > 0,
      "Enter a positive monthly fee"
    ),
  daysPerWeek: z.enum(DAY_VALUES, { message: "Choose how many days per week" }),
  description: z
    .string()
    .trim()
    .min(20, "Describe the tuition in at least 20 characters")
    .max(2000, "Description must be 2000 characters or fewer"),
  bannerImage: z
    .string()
    .trim()
    .max(1000, "Banner URL is too long")
    .refine(
      (value) => !value || /^https?:\/\/.+/.test(value),
      "Enter a full image URL starting with http:// or https://"
    ),
});

export type PostTuitionValues = z.infer<typeof postTuitionSchema>;
