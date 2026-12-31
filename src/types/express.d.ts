import { UserRole } from "../entities/user.entity";

export { };

declare global {
    namespace Express {
        interface Request {
            auth?: {
                userId: string;
                sessionId: string;
                role: UserRole;
            };
        }
    }
}