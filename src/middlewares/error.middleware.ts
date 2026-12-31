/* eslint-disable @typescript-eslint/naming-convention */
import { Request, Response, NextFunction } from "express";
import multer from "multer";

const errorMap: Record<string, { status: number; message: string }> = {
    INVALID_CREDENTIALS: {
        status: 401,
        message: "Invalid username or password"
    },

    CATEGORY_NOT_FOUND: {
        status: 404,
        message: "Category not found"
    },

    PARENT_CATEGORY_NOT_FOUND: {
        status: 404,
        message: "Parent category not found"
    },

    CATEGORY_ALREADY_EXISTS: {
        status: 409,
        message: "Category already exists under this parent"
    },

    CATEGORY_CANNOT_BE_OWN_PARENT: {
        status: 400,
        message: "Category cannot be its own parent"
    },

    CATEGORY_CIRCULAR_REFERENCE: {
        status: 400,
        message: "Circular category relationship is not allowed"
    },

    CATEGORY_HAS_CHILDREN: {
        status: 409,
        message: "Delete child categories before deleting this category"
    },

    CATEGORY_HAS_EVENTS: {
        status: 409,
        message: "This category contains events and cannot be deleted"
    },

    // Events
    INVALID_PUBLISH_DATE: {
        status: 400,
        message: "Invalid event publication date"
    },

    INVALID_TIMEZONE: {
        status: 400,
        message: "Invalid timezone provided"
    },

    EVENT_NOT_FOUND: {
        status: 404,
        message: "Event not found"
    },

    EVENT_ALREADY_EXISTS: {
        status: 409,
        message: "An event with this title already exists in this category."
    }
};

export function errorHandler(error: Error, _req: Request, res: Response, _next: NextFunction) {
    console.error(error);

    // 1. Handle mapped application errors
    const mappedError = errorMap[error.message];

    if (mappedError) {
        res.status(mappedError.status).json({
            success: false,
            message: mappedError.message
        });
        return;
    }

    // 2. Handle Multer errors
    if (error instanceof multer.MulterError) {
        res.status(400).json({
            success: false,
            message: error.message
        });
        return;
    }

    // 3. Handle unsupported image type
    if (error.message === "Only JPEG, PNG and WEBP images are allowed") {
        res.status(400).json({
            success: false,
            message: error.message
        });
        return;
    }

    // 4. Generic server error
    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
}
