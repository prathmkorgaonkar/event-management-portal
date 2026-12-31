
import "reflect-metadata";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import { AppDataSource } from "./data-source";
import { User, UserRole } from "../entities/user.entity";

dotenv.config();

async function seedAdmin() {
    try {
        await AppDataSource.initialize();

        const username = process.env.ADMIN_USERNAME;
        const password = process.env.ADMIN_PASSWORD;

        if (!username || !password || Buffer.byteLength(password, "utf8") > 72) {
            throw new Error(
                "Provide ADMIN_USERNAME and ADMIN_PASSWORD (maximum 72 password bytes)"
            );
        }

        const userRepository = AppDataSource.getRepository(User);

        const existingAdmin = await userRepository.findOne({
            where: { username }
        });

        if (existingAdmin) {
            // console.log("Admin account already exists");
            return;
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const admin = userRepository.create({
            username,
            passwordHash,
            role: UserRole.ADMIN,
            timezone: "Asia/Kolkata",
            isActive: true
        });

        await userRepository.save(admin);

        // console.log("Admin account created successfully");

    } catch (error) {
        console.error("Admin seeding failed:", error);
        process.exitCode = 1;

    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    }
}

seedAdmin();
