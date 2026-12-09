'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "Habits"
      ADD COLUMN "scheduleDays" INTEGER[] NOT NULL
      DEFAULT ARRAY[0, 1, 2, 3, 4, 5, 6]::INTEGER[];

      ALTER TABLE "Habits"
      ADD CONSTRAINT "habits_scheduleDays_check"
      CHECK (
        cardinality("scheduleDays") BETWEEN 1 AND 7
        AND "scheduleDays" <@ ARRAY[0, 1, 2, 3, 4, 5, 6]::INTEGER[]
      );

      CREATE TYPE "enum_HabitLogs_status" AS ENUM ('COMPLETED', 'MISSED');

      ALTER TABLE "HabitLogs"
      ADD COLUMN "status" "enum_HabitLogs_status" NOT NULL DEFAULT 'COMPLETED';
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "HabitLogs" DROP COLUMN "status";
      DROP TYPE IF EXISTS "enum_HabitLogs_status";
      ALTER TABLE "Habits" DROP CONSTRAINT "habits_scheduleDays_check";
      ALTER TABLE "Habits" DROP COLUMN "scheduleDays";
    `);
  },
};