/* eslint-disable no-console */
import "reflect-metadata";
import dotenv from "dotenv";
import { createServer } from "http";

import app from "./app";
import { AppDataSource } from "./database/data-source";
import { initializeSocket } from "./config/socket";

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

async function bootstrap() {
  try {
    await AppDataSource.initialize();

    console.log("PostgreSQL connected successfully");

    const httpServer = createServer(app);

    // Initialize Socket.IO
    initializeSocket(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.IO initialized successfully");
    });

  } catch (error) {
    console.error("Application startup failed:", error);
    process.exit(1);
  }
}

bootstrap();
