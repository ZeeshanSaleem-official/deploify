import { z } from "zod";

export const contactSchema = z.object({
  name: z.string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters")
    .regex(/^[a-zA-Z0-9\s-']+$/, "Name contains invalid characters"),
  email: z.string()
    .email("Invalid email address")
    .max(150, "Email cannot exceed 150 characters"),
  topic: z.string()
    .min(1, "Topic is required")
    .max(50, "Topic cannot exceed 50 characters")
    .regex(/^[a-zA-Z0-9\s-]+$/, "Topic contains invalid characters"),
  message: z.string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message cannot exceed 2000 characters")
    .refine((val) => !/<[^>]*>/.test(val), {
      message: "Message cannot contain HTML or script tags",
    }),
});

export type IContact = z.infer<typeof contactSchema>;
