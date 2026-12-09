import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface UserBadgeAttributes {
  id: string;
  userId: string;
  badgeId: string;
  awardedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserBadgeCreationAttributes
  extends Optional<UserBadgeAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class UserBadge
  extends Model<UserBadgeAttributes, UserBadgeCreationAttributes>
  implements UserBadgeAttributes
{
  declare id: string;
  declare userId: string;
  declare badgeId: string;
  declare awardedAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    UserBadge.belongsTo(models.User,  { foreignKey: 'userId',  as: 'user' });
    UserBadge.belongsTo(models.Badge, { foreignKey: 'badgeId', as: 'badge' });
  }
}

UserBadge.init(
  {
    id:        { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId:    { type: DataTypes.UUID, allowNull: false },
    badgeId:   { type: DataTypes.UUID, allowNull: false },
    awardedAt: { type: DataTypes.DATE, allowNull: false },
  },
  { sequelize, modelName: 'UserBadge', tableName: 'UserBadges' },
);

export default UserBadge;

