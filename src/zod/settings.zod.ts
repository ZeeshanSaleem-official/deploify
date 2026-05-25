import { z } from "zod";

export const updateFullNameSchema = z.object({
    fullName: z.string().min(1, "Full name is required").max(32, "Full name must be at most 32 characters"),
});

export type IUpdateFullName = z.infer<typeof updateFullNameSchema>;

export const updatePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters").max(64, "Password must be at most 64 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

export type IUpdatePassword = z.infer<typeof updatePasswordSchema>;
