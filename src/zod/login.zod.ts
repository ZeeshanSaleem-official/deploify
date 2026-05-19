import { z } from "zod";

export const loginSchema = z.object({
    email: z.string()
        .min(1, "Email is required")
        .email("Invalid email address"),

    password: z.string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters")
        .max(64, "Password must be at most 64 characters"),
});

export type ILogin = z.infer<typeof loginSchema>;
