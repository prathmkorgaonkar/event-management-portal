
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { AuthRepository } from "../repositories/auth.repository";
import { UserRole } from "../entities/user.entity";

const authRepository = new AuthRepository();

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const authorization = req.headers.authorization;

        if (!authorization?.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                message: "Authentication token required"
            });
            return;
        }

        const token = authorization.substring(7);
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET_NOT_CONFIGURED");
        }

        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"]
        });

        if (typeof decoded === "string") {
            res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
            return;
        }

        const payload = decoded as JwtPayload & { sid?: string; role?: UserRole; };

        // Explicitly validate required JWT claims
        if (typeof payload.sub !== "string" || typeof payload.sid !== "string" ||
            !["admin", "user"].includes(payload.role ?? "")) {
            res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
            return;
        }

        const session = await authRepository.findActiveSession(
            payload.sid,
            payload.sub
        );

        if (!session || session.expiresAt.getTime() <= Date.now() || !session.user.isActive) {
            res.status(401).json({
                success: false,
                message: "Session expired or invalid"
            });
            return;
        }

        req.auth = {
            userId: payload.sub,
            sessionId: payload.sid,
            role: session.user.role
        };

        next();

    } catch (error) {
        if (error instanceof Error && error.message === "JWT_SECRET_NOT_CONFIGURED") {
            next(error);
            return;
        }

        res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token"
        });
    }
}
