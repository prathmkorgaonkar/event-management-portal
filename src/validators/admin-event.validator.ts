
import { z } from "zod";

export const adminEventQuerySchema = z.object({
    status: z
        .enum(["published", "unpublished"])
        .optional(),

    search: z
        .string()
        .trim()
        .max(200)
        .optional(),

    page: z
        .string()
        .regex(/^[1-9]\d*$/)
        .optional()
        .transform((value) => value ? Number(value) : 1),

    limit: z
        .string()
        .regex(/^[1-9]\d*$/)
        .optional()
        .transform((value) => value ? Number(value) : 10),

    timezone: z
        .string()
        .optional()
        .default("Asia/Kolkata")
}).refine(
    (data) => data.limit <= 100,
    {
        message: "Limit cannot exceed 100",
        path: ["limit"]
    }
);

export type AdminEventQuery = z.infer<typeof adminEventQuerySchema>;
