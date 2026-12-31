
import { z } from "zod";

export const loginSchema = z.object({
  username: z.string()
    .trim()
    .min(3, "Username is required")
    .max(100),

  password: z.string()
    .min(8, "Password must contain at least 8 characters")
    .max(128)
});

export type LoginInput = z.infer<typeof loginSchema>;
