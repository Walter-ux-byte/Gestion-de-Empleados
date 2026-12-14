import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddImagenToPersona1795000000000 implements MigrationInterface {
  name = 'AddImagenToPersona1795000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "persona" ADD COLUMN IF NOT EXISTS "imagen" character varying',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "persona" DROP COLUMN IF EXISTS "imagen"',
    );
  }
}
