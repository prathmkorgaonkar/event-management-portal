import { z } from "zod";

export const createEventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(200, "Title cannot exceed 200 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters"),

  categoryId: z
    .string()
    .uuid("Invalid category ID"),

  publishAt: z
    .string()
    .datetime({
      offset: true,
      message: "Publish date must be a valid ISO 8601 date with timezone"
    })
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
