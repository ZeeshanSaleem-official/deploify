import { z } from "zod";

export const requestPassResetSchema = z.object({
    email: z.string()
        .min(1, "Email is required")
        .email("Invalid email address"),
});

export type IRequestPassReset = z.infer<typeof requestPassResetSchema>;
