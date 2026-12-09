'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('QuizRecords', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      assessmentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Assessments', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      studentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      attended: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      score: {
        type: Sequelize.DECIMAL(6, 2),
        allowNull: true,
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

    await queryInterface.addIndex('QuizRecords', ['assessmentId', 'studentId'], {
      unique: true,
      name: 'quizrecords_assessmentId_studentId_unique',
    });

    await queryInterface.addIndex('QuizRecords', ['studentId'], {
      name: 'quizrecords_studentId_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('QuizRecords');
  },
};

