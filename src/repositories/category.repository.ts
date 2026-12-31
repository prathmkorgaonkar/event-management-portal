
import { AppDataSource } from "../database/data-source";
import { Category } from "../entities/category.entity";
import { Events } from "../entities/event.entity";

export class CategoryRepository {

    private repository = AppDataSource.getRepository(Category);

    async findById(id: string) {
        return this.repository.findOne({
            where: { id },
            relations: { parent: true }
        });
    }

    async findByNameAndParent(name: string, parentId: string | null, excludeId?: string) {
        const query = this.repository
            .createQueryBuilder("category")
            .where("LOWER(category.name) = LOWER(:name)", { name });

        if (parentId) {
            query.andWhere("category.parent_id = :parentId", {
                parentId
            });
        } else {
            query.andWhere("category.parent_id IS NULL");
        }

        if (excludeId) {
            query.andWhere("category.id != :excludeId", { excludeId });
        }

        return query.getOne();
    }

    async create(data: Partial<Category>) {
        const category = this.repository.create(data);
        return this.repository.save(category);
    }

    async update(id: string, data: Partial<Category>) {
        await this.repository.update(id, data);
        return this.findById(id);
    }

    async findAll() {
        return this.repository.find({
            relations: { parent: true },
            order: { name: "ASC" }
        });
    }

    async hasChildren(id: string): Promise<boolean> {
        const count = await this.repository.count({
            where: {
                parent: { id }
            }
        });

        return count > 0;
    }

    async hasEvents(id: string): Promise<boolean> {
        const count = await AppDataSource
            .getRepository(Events)
            .count({
                where: {
                    category: { id }
                }
            });

        return count > 0;
    }

    async delete(id: string) {
        return this.repository.delete(id);
    }

    async isDescendant(categoryId: string, possibleParentId: string): Promise<boolean> {

        const result = await this.repository.query(
            `
      WITH RECURSIVE descendants AS (
        SELECT id
        FROM categories
        WHERE parent_id = $1

        UNION ALL

        SELECT c.id
        FROM categories c
        INNER JOIN descendants d
          ON c.parent_id = d.id
      )
      SELECT EXISTS (
        SELECT 1
        FROM descendants
        WHERE id = $2
      ) AS "isDescendant"
      `,
            [categoryId, possibleParentId]
        );

        return result[0].isDescendant;
    }

    async saveCategory(category: Category) {
        return this.repository.save(category);
    }
}
