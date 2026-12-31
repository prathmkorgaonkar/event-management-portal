
import { Request, Response, NextFunction } from "express";

import { CategoryService } from "../services/category.service";

import { createCategorySchema, updateCategorySchema, categoryIdSchema } from "../validators/category.validator";

const categoryService = new CategoryService();

export class CategoryController {

    static create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {

            const validation = createCategorySchema.safeParse(req.body);

            if (!validation.success) {
                res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    errors: validation.error.flatten().fieldErrors
                });
                return;
            }

            const category = await categoryService.createCategory(validation.data);

            res.status(201).json({
                success: true,
                message: "Category created successfully",
                data: category
            });

        } catch (error) {
            next(error);
        }
    };

    static getAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {

            const categories = await categoryService.getAllCategories();

            res.status(200).json({ success: true, data: categories });

        } catch (error) {
            next(error);
        }
    };

    static getTree = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {

            const categories = await categoryService.getCategoryTree();

            res.status(200).json({ success: true, data: categories });

        } catch (error) {
            next(error);
        }
    };

    static getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {

            const validation = categoryIdSchema.safeParse(req.params.id);

            if (!validation.success) {
                res.status(400).json({ success: false, message: "Invalid category ID" });
                return;
            }

            const category = await categoryService.getCategoryById(validation.data);

            res.status(200).json({ success: true, data: category });

        } catch (error) {
            next(error);
        }
    };

    static update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {

            const idValidation = categoryIdSchema.safeParse(req.params.id);

            if (!idValidation.success) {
                res.status(400).json({ success: false, message: "Invalid category ID" });
                return;
            }

            const validation = updateCategorySchema.safeParse(req.body);

            if (!validation.success) {
                res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    errors: validation.error.flatten().fieldErrors
                });
                return;
            }

            const category = await categoryService.updateCategory(idValidation.data, validation.data);

            res.status(200).json({
                success: true,
                message: "Category updated successfully",
                data: category
            });

        } catch (error) {
            next(error);
        }
    };

    static delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {

            const validation = categoryIdSchema.safeParse(req.params.id);

            if (!validation.success) {
                res.status(400).json({ success: false, message: "Invalid category ID" });
                return;
            }

            const result = await categoryService.deleteCategory(validation.data);

            res.status(200).json({ success: true, ...result });

        } catch (error) {
            next(error);
        }
    };
}
