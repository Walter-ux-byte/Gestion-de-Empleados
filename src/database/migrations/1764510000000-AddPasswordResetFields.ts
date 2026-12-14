import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPasswordResetFields1764510000000 implements MigrationInterface {
  name = 'AddPasswordResetFields1764510000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "user" ADD "resetCode" character varying(6)',
    );
    await queryRunner.query(
      'ALTER TABLE "user" ADD "resetCodeExpires" TIMESTAMP',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "user" DROP COLUMN "resetCodeExpires"',
    );
    await queryRunner.query('ALTER TABLE "user" DROP COLUMN "resetCode"');
  }
}
