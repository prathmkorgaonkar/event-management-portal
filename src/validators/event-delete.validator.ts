import { z } from "zod";

export const eventIdSchema = z.object({
    id: z.string().uuid("Invalid event ID")
});

export const permanentDeleteSchema = z.object({
    confirm: z.literal(true, {
        error: "Please confirm permanent deletion"
    })
});
