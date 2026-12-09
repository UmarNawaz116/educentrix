'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('UserBadges', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      userId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      badgeId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Badges', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      awardedAt: {
        type: Sequelize.DATE,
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

    await queryInterface.addIndex('UserBadges', ['userId', 'badgeId'], {
      unique: true,
      name: 'userbadges_userId_badgeId_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('UserBadges');
  },
};

