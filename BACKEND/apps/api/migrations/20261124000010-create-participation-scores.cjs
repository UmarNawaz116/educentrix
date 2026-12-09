'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ParticipationScores', {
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
      sectionId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Sections', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
      },
      weekStart: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      score: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      enteredBy: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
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
      'ALTER TABLE "ParticipationScores" ADD CONSTRAINT "participationscores_score_range" CHECK ("score" >= 0 AND "score" <= 100)',
    );

    await queryInterface.addIndex('ParticipationScores', ['studentId', 'sectionId', 'weekStart'], {
      unique: true,
      name: 'participationscores_studentId_sectionId_weekStart_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ParticipationScores');
  },
};

