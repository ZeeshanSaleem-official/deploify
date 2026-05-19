import { z } from "zod";

export const resetPasswordSchema = z.object({
    token: z.string()
        .min(1, "Token is required"),

    newPassword: z.string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters")
        .max(64, "Password must be at most 64 characters"),

    confirmNewPassword: z.string()
        .min(1, "Confirm Password is required")
        .min(8, "Confirm Password must be at least 8 characters")
        .max(64, "Confirm Password must be at most 64 characters"),

}).refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
});

export type IResetPassword = z.infer<typeof resetPasswordSchema>;
