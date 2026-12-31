import { MigrationInterface, QueryRunner } from "typeorm";

export class EnforceSingleActiveSession1798605678193 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_one_active_session_per_user"
      ON "user_sessions" ("user_id")
      WHERE "is_active" = true
    `);

    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
      DROP INDEX IF EXISTS "UQ_one_active_session_per_user"
    `);

    }

}
