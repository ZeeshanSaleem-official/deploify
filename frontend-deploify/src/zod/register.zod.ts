import { z } from "zod";

export const registerSchema = z.object({
    fullName: z.string()
        .min(1, "Full Name is required")
        .min(3, "Full Name must be at least 3 characters")
        .max(100, "Full Name must be at most 100 characters"),

    email: z.string()
        .min(1, "Email is required")
        .email("Invalid email address"),

    password: z.string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters")
        .max(64, "Password must be at most 64 characters"),

    confirmPassword: z.string()
        .min(1, "Confirm Password is required")
        .min(8, "Confirm Password must be at least 8 characters")
        .max(64, "Confirm Password must be at most 64 characters"),

}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

export type IRegister = z.infer<typeof registerSchema>;