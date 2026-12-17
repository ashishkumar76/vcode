import { z } from "zod";

export const signupSchema = z.object({
    name: z.string().trim()
        .min(2, "Name must contain at least 2 characters")
        .max(50, "Name must contain at most 50 characters"),
    email: z.string().trim().toLowerCase()
        .max(254, "Email address is too long")
        .email("Please enter a valid email address"),
    password: z.string()
        .min(8, "Password must contain at least 8 characters")
        .max(72, "Password must contain at most 72 characters")
        .regex(/[A-Za-z]/, "Password must contain at least one letter")
        .regex(/[0-9]/, "Password must contain at least one number"),
});
// Note: z.object strips unknown keys, so a "role" field in the signup body is ignored.

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required").max(200),
});
