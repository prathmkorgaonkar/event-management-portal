
import { z } from "zod";

export const createCategorySchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Category name must contain at least 2 characters")
        .max(150, "Category name cannot exceed 150 characters"),

    parentId: z.string()
        .uuid("Invalid parent category ID")
        .nullable()
        .optional()
});

export const updateCategorySchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(150)
        .optional(),

    parentId: z.string()
        .uuid("Invalid parent category ID")
        .nullable()
        .optional()
}).refine((data) => data.name !== undefined || data.parentId !== undefined, {
    message: "At least one field is required"
}
);

export const categoryIdSchema = z.string().uuid();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
