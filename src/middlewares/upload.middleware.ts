import multer from "multer";
import path from "path";
import fs from "fs";
import { Request, Response, NextFunction } from "express";
import { removeUploadedFiles } from "../utils/file.util";

const uploadRoot = process.env.FILE_LOCATION;

if (!uploadRoot) {
    throw new Error("FILE_LOCATION environment variable is missing");
}

const uploadDirectory = path.resolve(uploadRoot, "events");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (_req, _file, callback) => { callback(null, uploadDirectory); },

    filename: (_req, file, callback) => {
        const uniqueName =
            `${Date.now()}-${Math.round(Math.random() * 1e9)}` +
            path.extname(file.originalname).toLowerCase();

        callback(null, uniqueName);
    }
});

const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const fileFilter = (_req: Request, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(
            new Error("Only JPEG, PNG and WEBP images are allowed")
        );
    }

    callback(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        files: 5,
        fileSize: 5 * 1024 * 1024
    }
});

const multerUpload = upload.array("photos", 5);

export const uploadEventPhotos = (req: Request, res: Response, next: NextFunction): void => {
    multerUpload(req, res, async (error) => {
        if (error) {
            const files = (req.files as Express.Multer.File[]) || [];

            await removeUploadedFiles(files);

            next(error);
            return;
        }

        next();
    });
};
