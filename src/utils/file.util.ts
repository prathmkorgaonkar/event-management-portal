import fs from "fs/promises";

export const removeUploadedFiles = async (files: Express.Multer.File[]): Promise<void> => {
    await Promise.all(
        files.map(async (file) => {
            try {
                await fs.unlink(file.path);
            } catch (error) {
                const fileError = error as NodeJS.ErrnoException;

                if (fileError.code !== "ENOENT") {
                    console.error(
                        `Failed to remove uploaded file: ${file.filename}`,
                        error
                    );
                }
            }
        })
    );
};
