import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1798605127591 implements MigrationInterface {
    name = 'InitialSchema1798605127591';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "timezone" character varying(100) NOT NULL DEFAULT 'Asia/Kolkata'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "timezone"`);
    }

}
