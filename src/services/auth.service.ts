
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../database/data-source";

import { AuthRepository } from "../repositories/auth.repository";
import { LoginInput } from "../validators/auth.validator";
import { forceLogout } from "../config/socket";

const authRepository = new AuthRepository();

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

export class AuthService {

    async login(input: LoginInput, userAgent?: string, ipAddress?: string) {
        const user = await authRepository.findUserByUsername(
            input.username
        );

        // Use a generic authentication error to avoid
        // revealing whether a username exists.
        if (!user || !user.isActive) {
            throw new Error("INVALID_CREDENTIALS");
        }

        const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);

        if (!passwordMatches) {
            throw new Error("INVALID_CREDENTIALS");
        }

        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            throw new Error("JWT_SECRET_NOT_CONFIGURED");
        }


        const result = await AppDataSource.transaction(
            async (manager) => {

                const lockedUser = await authRepository.lockUser(manager, user.id);

                if (!lockedUser || !lockedUser.isActive) {
                    throw new Error("INVALID_CREDENTIALS");
                }

                // 1. Get previous active session IDs.
                const previousSessions = await authRepository.findActiveSessionsForUser(manager, lockedUser.id);

                // 2. Invalidate previous sessions.
                await authRepository.deactivatePreviousSessions(manager, lockedUser.id);

                // 3. Create new session.
                const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

                const session = await authRepository.createSession(
                    manager,
                    {
                        userId: lockedUser.id,
                        isActive: true,
                        userAgent: userAgent?.slice(0, 500) || null,
                        ipAddress: ipAddress?.slice(0, 45) || null,
                        expiresAt
                    }
                );

                // 4. Generate JWT.
                const token = jwt.sign(
                    { sid: session.id, role: lockedUser.role },
                    jwtSecret,
                    { subject: lockedUser.id, expiresIn: "24h" }
                );

                return {
                    token,
                    sessionId: session.id,

                    previousSessionIds: previousSessions.map(
                        (item) => item.id
                    ),

                    user: {
                        id: lockedUser.id,
                        username: lockedUser.username,
                        role: lockedUser.role,
                        timezone: lockedUser.timezone
                    }
                };
            }
        );

        // Transaction has successfully committed here.

        // 5. Notify previous browsers.
        for (const sessionId of result.previousSessionIds) {
            forceLogout(sessionId);
        }

        // Do not expose previous session IDs in the API response.
        // eslint-disable-next-line @typescript-eslint/naming-convention
        const { previousSessionIds: _previousSessionIds, ...response } = result;

        return response;

    }

    async logout(sessionId: string, userId: string) {
        await authRepository.deactivateSession(
            sessionId,
            userId
        );

        return {
            message: "Logged out successfully"
        };
    }
}
