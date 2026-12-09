'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('HabitLogs', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      habitId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Habits', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      date: {
        type: Sequelize.DATEONLY,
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

    await queryInterface.addIndex('HabitLogs', ['habitId', 'date'], {
      unique: true,
      name: 'habitlogs_habitId_date_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('HabitLogs');
  },
};

