'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('TimetableSlots', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      sectionId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Sections', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      dayOfWeek: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      startTime: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      endTime: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      room: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.sequelize.query(
      'ALTER TABLE "TimetableSlots" ADD CONSTRAINT "timetableslots_dayofweek_range" CHECK ("dayOfWeek" >= 0 AND "dayOfWeek" <= 6)',
    );

    await queryInterface.addIndex('TimetableSlots', ['sectionId'], {
      name: 'timetableslots_sectionId_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('TimetableSlots');
  },
};

