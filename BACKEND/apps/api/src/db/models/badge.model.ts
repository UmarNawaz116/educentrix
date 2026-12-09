import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface BadgeAttributes {
  id: string;
  code: string;
  name: string;
  description: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface BadgeCreationAttributes
  extends Optional<BadgeAttributes, 'id' | 'description' | 'createdAt' | 'updatedAt'> {}

class Badge extends Model<BadgeAttributes, BadgeCreationAttributes> implements BadgeAttributes {
  declare id: string;
  declare code: string;
  declare name: string;
  declare description: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Badge.hasMany(models.UserBadge, { foreignKey: 'badgeId', as: 'userBadges' });
  }
}

Badge.init(
  {
    id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    code:        { type: DataTypes.STRING(50), allowNull: false, unique: true },
    name:        { type: DataTypes.STRING(150), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, modelName: 'Badge', tableName: 'Badges' },
);

export default Badge;

