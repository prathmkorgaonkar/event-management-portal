import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUniqueEventTitleIndex1798701667095 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_event_user_category_title_active"
            ON "events" (
                "user_id",
                "category_id",
                LOWER("title")
            )
            WHERE "deleted_at" IS NULL;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP INDEX IF EXISTS "UQ_event_user_category_title_active";
        `);
    }

}
