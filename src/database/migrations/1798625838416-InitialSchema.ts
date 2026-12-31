import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1798625838416 implements MigrationInterface {
    name = 'InitialSchema1798625838416';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "event_media" DROP COLUMN "file_path"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "event_media" ADD "file_path" character varying(500) NOT NULL`);
    }

}
