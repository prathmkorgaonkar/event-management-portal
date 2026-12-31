import { Request, Response, NextFunction } from "express";
import { EventService } from "../services/event.service";
import { createEventSchema } from "../validators/event.validator";
import { adminEventQuerySchema } from "../validators/admin-event.validator";
import { eventIdSchema, permanentDeleteSchema } from "../validators/event-delete.validator";
import { removeUploadedFiles } from "../utils/file.util";

export class EventController {

    static create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const files = (req.files as Express.Multer.File[]) || [];

        try {
            // 1. Validate request body
            const validation = createEventSchema.safeParse(req.body);

            if (!validation.success) {
                await removeUploadedFiles(files);

                res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    errors: validation.error.issues
                });

                return;
            }

            // 2. Create event
            const event = await EventService.createEvent(
                validation.data,
                req.auth!.userId,
                files
            );

            // 3. Send response
            res.status(201).json({
                success: true,
                message: "Event created successfully",
                data: event
            });

        } catch (error) {
            // Remove uploaded files if event creation fails
            await removeUploadedFiles(files);

            next(error);
        }
    };

    // Public: Get published events
    static getPublishedEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const timezone =
                typeof req.query.timezone === "string"
                    ? req.query.timezone
                    : "Asia/Kolkata";

            const events = await EventService.getPublishedEvents(timezone);

            res.status(200).json({
                success: true,
                count: events.length,
                timezone,
                data: events
            });
        } catch (error) {
            next(error);
        }
    };

    // Admin: Get all events with filters
    static getAdminEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const validation = adminEventQuerySchema.safeParse(req.query);

            if (!validation.success) {
                res.status(400).json({
                    success: false,
                    message: "Invalid query parameters",
                    errors: validation.error.issues
                });
                return;
            }

            const result = await EventService.getAdminEvents(validation.data);

            res.status(200).json({
                success: true,
                count: result.data.length,
                timezone: validation.data.timezone,
                pagination: result.pagination,
                data: result.data
            });
        } catch (error) {
            next(error);
        }
    };

    // Admin: Soft delete event
    static softDelete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const validation = eventIdSchema.safeParse(req.params);

            if (!validation.success) {
                res.status(400).json({
                    success: false,
                    message: "Invalid event ID",
                    errors: validation.error.issues
                });
                return;
            }

            const event = await EventService.softDeleteEvent(validation.data.id);

            res.status(200).json({
                success: true,
                message: "Event moved to trash successfully",
                data: event
            });
        } catch (error) {
            next(error);
        }
    };

    // Admin: Permanently delete event
    static permanentlyDelete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const idValidation = eventIdSchema.safeParse(req.params);

            if (!idValidation.success) {
                res.status(400).json({
                    success: false,
                    message: "Invalid event ID",
                    errors: idValidation.error.issues
                });
                return;
            }

            const confirmation = permanentDeleteSchema.safeParse(req.body);

            if (!confirmation.success) {
                res.status(400).json({
                    success: false,
                    message: "Permanent deletion confirmation is required",
                    errors: confirmation.error.issues
                });
                return;
            }

            const event = await EventService.permanentlyDeleteEvent(idValidation.data.id);

            res.status(200).json({
                success: true,
                message: "Event permanently deleted successfully",
                data: event
            });
        } catch (error) {
            next(error);
        }
    };


    static getPublicEventById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const validation = eventIdSchema.safeParse(req.params);

            if (!validation.success) {
                res.status(400).json({
                    success: false,
                    message: "Invalid event ID"
                });
                return;
            }

            const timezone =
                typeof req.query.timezone === "string"
                    ? req.query.timezone
                    : "Asia/Kolkata";

            const event = await EventService.getPublicEventById(
                validation.data.id,
                timezone
            );

            res.status(200).json({
                success: true,
                data: event
            });
        } catch (error) {
            next(error);
        }
    };

    static getAdminEventById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const validation = eventIdSchema.safeParse(req.params);

            if (!validation.success) {
                res.status(400).json({
                    success: false,
                    message: "Invalid event ID"
                });
                return;
            }

            const timezone =
                typeof req.query.timezone === "string"
                    ? req.query.timezone
                    : "Asia/Kolkata";

            const event = await EventService.getAdminEventById(
                validation.data.id,
                timezone
            );

            res.status(200).json({
                success: true,
                data: event
            });
        } catch (error) {
            next(error);
        }
    };


}
