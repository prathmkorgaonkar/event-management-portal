import "reflect-metadata";
import dotenv from "dotenv";
import path from "path";
import { DataSource } from "typeorm";

dotenv.config();

// eslint-disable-next-line @typescript-eslint/naming-convention
export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USSERNAME || "postgres",
    password: process.env.DB_PASSWORD || "password",
    database: process.env.DB_DATABASE || "event_management_db",

    synchronize: false,
    // logging: process.env.NODE_ENV === "development",
    entities: [path.join(__dirname, "../entities/**/*{.ts,.js}")],
    migrations: [path.join(__dirname, "./migrations/*{.ts,.js}")]

});