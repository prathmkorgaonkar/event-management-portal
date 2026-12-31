import path from "path";
import fs from "fs/promises";
import { AppDataSource } from "../database/data-source";
import { EventRepository } from "../repositories/event.repository";
import { formatDateInTimezone, isValidTimezone } from "../utils/timezone.util";
import { AdminEventQuery } from "../validators/admin-event.validator";
import { CreateEventInput } from "../validators/event.validator";

interface UploadedEventFile {
    filename: string;
    mimetype: string;
}

export class EventService {

    static createEvent = async (data: CreateEventInput, userId: string, files: UploadedEventFile[]) => {
        // 1. Validate category
        const category = await EventRepository.findCategoryById(data.categoryId);

        if (!category) {
            throw new Error("CATEGORY_NOT_FOUND");
        }

        // 2. Convert publishAt string to Date
        const publishAt = new Date(data.publishAt);

        if (Number.isNaN(publishAt.getTime())) {
            throw new Error("INVALID_PUBLISH_DATE");
        }

        // 3. Prepare media information
        const mediaFiles = files.map((file) => ({
            fileName: file.filename,
            mimeType: file.mimetype
        }));

        // 4. Save event and media in one transaction
        return AppDataSource.transaction(async (manager) => {

            // 4.1 Check for duplicate event
            const existingEvent = await EventRepository.findDuplicateEvent(
                manager,
                data.title.trim(),
                userId,
                category.id
            );

            if (existingEvent) {
                throw new Error("EVENT_ALREADY_EXISTS");
            }

            // 4.2 Create event
            const event = await EventRepository.createEvent(
                manager,
                {
                    title: data.title.trim(),
                    description: data.description,
                    category,
                    userId,
                    publishAt
                }
            );

            // 4.3 Save media
            const media = await EventRepository.createEventMedia(manager, event, mediaFiles);

            return {
                id: event.id,
                title: event.title,
                description: event.description,
                categoryId: category.id,
                publishAt: event.publishAt,
                media
            };
        });
    };

    static getPublishedEvents = async (timezone: string) => {
        if (!isValidTimezone(timezone)) {
            throw new Error("INVALID_TIMEZONE");
        }

        const events = await EventRepository.findPublishedEvents();

        return events.map((event) => ({
            id: event.id,
            title: event.title,
            description: event.description,

            category: {
                id: event.category.id,
                name: event.category.name
            },

            publishAt: formatDateInTimezone(event.publishAt, timezone),

            media: event.media.map((file) => ({
                id: file.id,
                fileName: file.fileName,
                mimeType: file.mimeType,
                url: `/uploads/events/${encodeURIComponent(file.fileName)}`
            }))
        }));
    };

    static getAdminEvents = async (filters: AdminEventQuery) => {
        const { status, search, page, limit, timezone } = filters;

        if (!isValidTimezone(timezone)) {
            throw new Error("INVALID_TIMEZONE");
        }

        const [events, total] =
            await EventRepository.findAdminEvents(status, search, page, limit);

        const data = events.map((event) => {
            const isPublished = event.publishAt.getTime() <= Date.now();

            return {
                id: event.id,
                title: event.title,
                description: event.description,

                status: isPublished ? "published" : "unpublished",

                publishAt: formatDateInTimezone(
                    event.publishAt,
                    timezone
                ),

                category: {
                    id: event.category.id,
                    name: event.category.name
                },

                user: {
                    id: event.user.id,
                    username: event.user.username
                },

                media: event.media.map((file) => ({
                    id: file.id,
                    fileName: file.fileName,
                    mimeType: file.mimeType,
                    url: `/uploads/events/${encodeURIComponent(file.fileName)}`
                })),

                createdAt: formatDateInTimezone(
                    event.createdAt,
                    timezone
                )
            };
        });

        return {
            data,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
        };
    };

    static softDeleteEvent = async (eventId: string) => {
        const event = await EventRepository.findEventById(eventId);

        if (!event || event.deletedAt) {
            throw new Error("EVENT_NOT_FOUND");
        }

        await EventRepository.softDeleteEvent(eventId);

        return {
            id: event.id,
            title: event.title
        };
    };

    static permanentlyDeleteEvent = async (eventId: string) => {
        const event = await EventRepository.findEventById(eventId);

        if (!event) {
            throw new Error("EVENT_NOT_FOUND");
        }

        // Save filenames before deleting the database records
        const fileNames = event.media.map((media) => media.fileName);

        // Delete event and related media records from database
        await EventRepository.permanentlyDeleteEvent(eventId);

        // Delete physical files after successful database deletion
        const uploadRoot = process.env.FILE_LOCATION;

        if (!uploadRoot) {
            throw new Error("FILE_LOCATION environment variable is missing");
        }

        const uploadDirectory = path.resolve(uploadRoot, "events");

        await Promise.all(
            fileNames.map(async (fileName) => {
                const safeFileName = path.basename(fileName);
                const filePath = path.join(uploadDirectory, safeFileName);

                try {
                    await fs.unlink(filePath);
                } catch (error) {
                    const fileError = error as NodeJS.ErrnoException;

                    if (fileError.code !== "ENOENT") {
                        console.error(
                            `Failed to delete event image: ${safeFileName}`,
                            error
                        );
                    }
                }
            })
        );

        return {
            id: event.id,
            title: event.title
        };
    };

    static getPublicEventById = async (eventId: string, timezone: string) => {
        if (!isValidTimezone(timezone)) {
            throw new Error("INVALID_TIMEZONE");
        }

        const event = await EventRepository.findPublicEventById(eventId);

        if (!event) {
            throw new Error("EVENT_NOT_FOUND");
        }

        return {
            id: event.id,
            title: event.title,
            description: event.description,
            category: {
                id: event.category.id,
                name: event.category.name
            },
            publishAt: formatDateInTimezone(event.publishAt, timezone),
            media: event.media.map((file) => ({
                id: file.id,
                fileName: file.fileName,
                mimeType: file.mimeType,
                url: `/uploads/events/${encodeURIComponent(file.fileName)}`
            }))
        };
    };

    static getAdminEventById = async (eventId: string, timezone: string) => {
        if (!isValidTimezone(timezone)) {
            throw new Error("INVALID_TIMEZONE");
        }

        const event = await EventRepository.findAdminEventById(eventId);

        if (!event) {
            throw new Error("EVENT_NOT_FOUND");
        }

        return {
            id: event.id,
            title: event.title,
            description: event.description,
            status: event.publishAt.getTime() <= Date.now()
                ? "published"
                : "unpublished",
            publishAt: formatDateInTimezone(event.publishAt, timezone),
            category: {
                id: event.category.id,
                name: event.category.name
            },
            user: {
                id: event.user.id,
                username: event.user.username
            },
            media: event.media.map((file) => ({
                id: file.id,
                fileName: file.fileName,
                mimeType: file.mimeType,
                url: `/uploads/events/${encodeURIComponent(file.fileName)}`
            }))
        };
    };

}
