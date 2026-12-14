import { z } from "zod";

/** Shared auth form schemas (client-side validation; the API validates again). */

export const signUpSchema = z.object({
  name: z
    .string()
    .min(2, "Enter your full name")
    .max(60, "Name must be 60 characters or fewer"),
  email: z.email("Enter a valid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(72, "Password must be 72 characters or fewer"),
  role: z.enum(["student", "tutor"], {
    message: "Choose whether you are a student or a tutor",
  }),
});

export type SignUpValues = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type SignInValues = z.infer<typeof signInSchema>;
