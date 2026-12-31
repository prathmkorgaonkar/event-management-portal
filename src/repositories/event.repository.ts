
import { EntityManager } from "typeorm";
import { AppDataSource } from "../database/data-source";
import { Category } from "../entities/category.entity";
import { Events } from "../entities/event.entity";
import { EventMedia } from "../entities/eventMedia.entity";
import { User } from "../entities/user.entity";

interface CreateEventData {
    title: string;
    description: string;
    category: Category;
    userId: string;
    publishAt: Date;
}

interface CreateEventMediaData {
    fileName: string;
    mimeType: string;
}

export class EventRepository {

    static findCategoryById = async (categoryId: string): Promise<Category | null> => {
        return AppDataSource.getRepository(Category).findOneBy({
            id: categoryId
        });
    };

    static createEvent = async (manager: EntityManager, data: CreateEventData): Promise<Events> => {
        const repository = manager.getRepository(Events);

        const event = repository.create({
            title: data.title,
            description: data.description,
            category: data.category,
            user: { id: data.userId } as User,
            publishAt: data.publishAt
        });

        return repository.save(event);
    };

    static createEventMedia = async (manager: EntityManager, event: Events, mediaFiles: CreateEventMediaData[]): Promise<EventMedia[]> => {
        const repository = manager.getRepository(EventMedia);

        const mediaEntities = mediaFiles.map((file) =>
            repository.create({
                event,
                fileName: file.fileName,
                mimeType: file.mimeType
            })
        );

        return repository.save(mediaEntities);
    };

    static findPublishedEvents = async (): Promise<Events[]> => {
        return AppDataSource.getRepository(Events)
            .createQueryBuilder("event")
            .leftJoinAndSelect("event.category", "category")
            .leftJoinAndSelect("event.media", "media")
            .leftJoinAndSelect("event.user", "user")
            .where("event.publish_at <= NOW()")
            .andWhere("event.deleted_at IS NULL")
            .orderBy("event.publish_at", "DESC")
            .getMany();
    };

    static findAdminEvents = async (status: "published" | "unpublished" | undefined, search: string | undefined, page: number, limit: number) => {
        const repository = AppDataSource.getRepository(Events);

        const query = repository
            .createQueryBuilder("event")
            .leftJoinAndSelect("event.category", "category")
            .leftJoinAndSelect("event.user", "user")
            .leftJoinAndSelect("event.media", "media")
            .where("event.deleted_at IS NULL");

        // Publication status filter
        if (status === "published") {
            query.andWhere("event.publish_at <= NOW()");
        }

        if (status === "unpublished") {
            query.andWhere("event.publish_at > NOW()");
        }

        // Search by title or description
        if (search) {
            query.andWhere(
                "(event.title ILIKE :search OR event.description ILIKE :search)",
                { search: `%${search}%` }
            );
        }

        query
            .orderBy("event.publishAt", "DESC")
            .skip((page - 1) * limit)
            .take(limit);

        return query.getManyAndCount();
    };

    static findEventById = async (eventId: string): Promise<Events | null> => {
        return AppDataSource.getRepository(Events).findOne({
            where: { id: eventId },
            relations: {
                media: true
            },
            withDeleted: true
        });
    };

    static softDeleteEvent = async (eventId: string): Promise<void> => {
        await AppDataSource.getRepository(Events).softDelete(eventId);
    };

    static permanentlyDeleteEvent = async (eventId: string): Promise<void> => {
        await AppDataSource.getRepository(Events).delete(eventId);
    };

    static findPublicEventById = async (eventId: string): Promise<Events | null> => {
        return AppDataSource.getRepository(Events)
            .createQueryBuilder("event")
            .leftJoinAndSelect("event.category", "category")
            .leftJoinAndSelect("event.media", "media")
            .where("event.id = :eventId", { eventId })
            .andWhere("event.publish_at <= NOW()")
            .andWhere("event.deleted_at IS NULL")
            .getOne();
    };

    static findAdminEventById = async (eventId: string): Promise<Events | null> => {
        return AppDataSource.getRepository(Events)
            .createQueryBuilder("event")
            .leftJoinAndSelect("event.category", "category")
            .leftJoinAndSelect("event.media", "media")
            .leftJoinAndSelect("event.user", "user")
            .where("event.id = :eventId", { eventId })
            .andWhere("event.deleted_at IS NULL")
            .getOne();
    };

    static findDuplicateEvent = async (manager: EntityManager, title: string, userId: string, categoryId: string): Promise<Events | null> => {
        return manager
            .getRepository(Events)
            .createQueryBuilder("event")
            .innerJoin("event.user", "user")
            .innerJoin("event.category", "category")
            .where("LOWER(event.title) = LOWER(:title)", { title })
            .andWhere("user.id = :userId", { userId })
            .andWhere("category.id = :categoryId", { categoryId })
            .getOne();
    };

}
