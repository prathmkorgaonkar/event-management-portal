
import { EntityManager } from "typeorm";
import { AppDataSource } from "../database/data-source";
import { User } from "../entities/user.entity";
import { UserSession } from "../entities/userSession.entity";

export class AuthRepository {

    // Find user by username
    async findUserByUsername(username: string) {
        const repository = AppDataSource.getRepository(User);

        return repository.findOne({
            where: { username }
        });
    }

    // Lock user row during login transaction
    async lockUser(manager: EntityManager, userId: string) {
        return manager.findOne(User, {
            where: { id: userId },
            lock: { mode: "pessimistic_write" }
        });
    }

    // Deactivate previous active sessions
    async deactivatePreviousSessions(manager: EntityManager, userId: string) {
        return manager.update(
            UserSession,
            { userId, isActive: true },
            { isActive: false }
        );
    }

    // Create new session
    async createSession(manager: EntityManager, sessionData: Partial<UserSession>) {
        const repository = manager.getRepository(UserSession);

        const session = repository.create(sessionData);

        return repository.save(session);
    }

    // Find active session
    async findActiveSession(sessionId: string, userId: string) {
        const repository = AppDataSource.getRepository(UserSession);

        return repository.findOne({
            where: {
                id: sessionId,
                userId,
                isActive: true
            },
            relations: { user: true }
        });
    }

    // Deactivate session during logout
    async deactivateSession(sessionId: string, userId: string) {
        const repository = AppDataSource.getRepository(UserSession);

        return repository.update(
            {
                id: sessionId,
                userId,
                isActive: true
            },
            {
                isActive: false
            }
        );
    }


    async findActiveSessionsForUser(manager: EntityManager, userId: string) {
        return manager.find(UserSession, {
            where: {
                userId,
                isActive: true
            },
            select: {
                id: true
            }
        });
    }

}
