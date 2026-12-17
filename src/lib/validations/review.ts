import { z } from "zod";

/**
 * Review form schema. Mirrors the server's `POST /student/tuitions/:id/reviews`
 * rules: integer rating 1–5 and required feedback up to 1000 characters.
 */
export const reviewSchema = z.object({
  rating: z
    .number()
    .int("Choose a whole-star rating")
    .min(1, "Choose a rating from 1 to 5 stars")
    .max(5, "Rating must be between 1 and 5"),
  feedback: z
    .string()
    .trim()
    .min(1, "Write a short review for this tuition")
    .max(1000, "Feedback must be 1000 characters or fewer"),
});

export type ReviewValues = z.infer<typeof reviewSchema>;
