'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Submissions', {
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
      fileUrl: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      filePublicId: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      submittedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      isLate: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      marks: {
        type: Sequelize.DECIMAL(6, 2),
        allowNull: true,
      },
      feedback: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      gradedAt: {
        type: Sequelize.DATE,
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

    await queryInterface.addIndex('Submissions', ['assessmentId', 'studentId'], {
      unique: true,
      name: 'submissions_assessmentId_studentId_unique',
    });

    await queryInterface.addIndex('Submissions', ['studentId'], {
      name: 'submissions_studentId_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Submissions');
  },
};

