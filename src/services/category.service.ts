
import { Category } from "../entities/category.entity";
import { CategoryRepository } from "../repositories/category.repository";
import { CategoryNode } from "../types/category.type";
import { CreateCategoryInput, UpdateCategoryInput } from "../validators/category.validator";

const categoryRepository = new CategoryRepository();

export class CategoryService {

    async createCategory(input: CreateCategoryInput) {

        const parentId = input.parentId ?? null;

        // Check whether parent category exists.
        let parent: Category | null = null;

        if (parentId) {
            parent = await categoryRepository.findById(parentId);

            if (!parent) {
                throw new Error("PARENT_CATEGORY_NOT_FOUND");
            }
        }

        // Prevent duplicate sibling category names.
        const existing = await categoryRepository.findByNameAndParent(input.name, parentId);

        if (existing) {
            throw new Error("CATEGORY_ALREADY_EXISTS");
        }

        const category = await categoryRepository.create({ name: input.name, parent });

        return category;
    }

    async getAllCategories() {
        return categoryRepository.findAll();
    }

    async getCategoryById(id: string) {

        const category = await categoryRepository.findById(id);

        if (!category) {
            throw new Error("CATEGORY_NOT_FOUND");
        }

        return category;
    }

    async getCategoryTree(): Promise<CategoryNode[]> {

        const categories = await categoryRepository.findAll();

        const categoryMap = new Map<string, CategoryNode>();

        // First create all category nodes.
        for (const category of categories) {
            categoryMap.set(category.id, {
                id: category.id,
                name: category.name,
                parentId: category.parent?.id ?? null,
                children: []
            });
        }

        const tree: CategoryNode[] = [];

        // Then attach children to their parents.
        for (const category of categories) {

            const node = categoryMap.get(category.id)!;

            if (node.parentId) {
                const parent = categoryMap.get(node.parentId);

                if (parent) {
                    parent.children.push(node);
                }
            } else {
                tree.push(node);
            }
        }

        return tree;
    }

    async updateCategory(id: string, input: UpdateCategoryInput) {

        const category = await categoryRepository.findById(id);

        if (!category) {
            throw new Error("CATEGORY_NOT_FOUND");
        }

        // Update name.
        if (input.name !== undefined) {

            const duplicate = await categoryRepository.findByNameAndParent(
                input.name,
                input.parentId === undefined
                    ? category.parent?.id ?? null
                    : input.parentId,
                id
            );

            if (duplicate && duplicate.id !== id) {
                throw new Error("CATEGORY_ALREADY_EXISTS");
            }

            category.name = input.name;
        }

        // Update parent.
        if (input.parentId !== undefined) {

            if (input.parentId === id) {
                throw new Error("CATEGORY_CANNOT_BE_OWN_PARENT");
            }

            let newParent: Category | null = null;

            if (input.parentId !== null) {

                newParent = await categoryRepository.findById(input.parentId);

                if (!newParent) {
                    throw new Error("PARENT_CATEGORY_NOT_FOUND");
                }

                // Prevent circular hierarchy.
                const isDescendant = await categoryRepository.isDescendant(id, input.parentId);

                if (isDescendant) {
                    throw new Error("CATEGORY_CIRCULAR_REFERENCE");
                }
            }

            category.parent = newParent;
        }

        return categoryRepository.saveCategory(category);
    }

    async deleteCategory(id: string) {

        const category = await categoryRepository.findById(id);

        if (!category) {
            throw new Error("CATEGORY_NOT_FOUND");
        }

        const hasChildren = await categoryRepository.hasChildren(id);

        if (hasChildren) {
            throw new Error("CATEGORY_HAS_CHILDREN");
        }

        const hasEvents = await categoryRepository.hasEvents(id);

        if (hasEvents) {
            throw new Error("CATEGORY_HAS_EVENTS");
        }

        await categoryRepository.delete(id);

        return { message: "Category deleted successfully" };
    }
}
