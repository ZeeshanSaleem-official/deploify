import { z } from "zod";

export const createDatabaseSchema = z.object({
  engine: z.enum(["postgres", "mysql", "mongodb", "redis"], {
    message: "Please select a database engine.",
  }),
  name: z.string()
    .min(3, "Database name must be at least 3 characters.")
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores are allowed.")
    .refine((val) => !["postgres", "mysql", "root", "admin"].includes(val.toLowerCase()), {
      message: "This database name is reserved.",
    }),
  password: z.string()
    .min(8, "Password must be at least 8 characters."),
});

export type CreateDatabaseSchemaType = z.infer<typeof createDatabaseSchema>;
