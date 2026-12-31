/* eslint-disable no-console */

import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import { AuthRepository } from "../repositories/auth.repository";

let io: Server | null = null;

const authRepository = new AuthRepository();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function initializeSocket(httpServer: any): Server {
    io = new Server(httpServer, {
        cors: {
            origin: [
                "http://127.0.0.1:5500",
                "http://localhost:5500"
            ],
            methods: ["GET", "POST"]
        }
    });

    // Authenticate every socket connection.
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const secret = process.env.JWT_SECRET;

            if (!secret) {
                return next(new Error("JWT secret not configured"));
            }

            const decoded = jwt.verify(token, secret, {
                algorithms: ["HS256"]
            });

            if (typeof decoded === "string" || typeof decoded.sub !== "string" || typeof decoded.sid !== "string") {
                return next(new Error("Invalid token"));
            }

            const session = await authRepository.findActiveSession(
                decoded.sid,
                decoded.sub
            );

            if (!session || session.expiresAt.getTime() <= Date.now() || !session.user.isActive) {
                return next(new Error("Session expired"));
            }

            socket.data.userId = decoded.sub;
            socket.data.sessionId = decoded.sid;

            next();

        } catch {
            next(new Error("Socket authentication failed"));
        }
    });

    io.on("connection", (socket) => {
        const sessionId = socket.data.sessionId;

        // Each browser joins its own session room.
        socket.join(`session:${sessionId}`);

        console.log(`Socket connected: ${sessionId}`);

        socket.on("disconnect", (reason) => {
            console.log(`Socket disconnected: ${reason}`);
        });
    });

    return io;
}

export function forceLogout(sessionId: string): void {
    if (!io) return;

    io.to(`session:${sessionId}`).emit("force_logout", {
        message: "You have logged in from another browser."
    });
}
