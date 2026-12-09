'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('RiskSnapshots', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      studentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      weekStart: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      label: {
        type: Sequelize.ENUM('low', 'medium', 'high'),
        allowNull: false,
      },
      submissionRate: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
      },
      lateSubmissionRate: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
      },
      missedQuizzes: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
      },
      quizPerformance: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
      },
      assignmentMarks: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
      },
      participationScore: {
        type: Sequelize.DECIMAL(5, 2),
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

    await queryInterface.addIndex('RiskSnapshots', ['studentId', 'weekStart'], {
      unique: true,
      name: 'risksnapshots_studentId_weekStart_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('RiskSnapshots');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_RiskSnapshots_label"');
  },
};

