import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface GamificationProfileAttributes {
  id: string;
  userId: string;
  xp: number;
  level: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GamificationProfileCreationAttributes
  extends Optional<GamificationProfileAttributes, 'id' | 'xp' | 'level' | 'createdAt' | 'updatedAt'> {}

class GamificationProfile
  extends Model<GamificationProfileAttributes, GamificationProfileCreationAttributes>
  implements GamificationProfileAttributes
{
  declare id: string;
  declare userId: string;
  declare xp: number;
  declare level: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    GamificationProfile.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

GamificationProfile.init(
  {
    id:     { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false, unique: true },
    xp:     { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    level:  { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  },
  { sequelize, modelName: 'GamificationProfile', tableName: 'GamificationProfiles' },
);

export default GamificationProfile;

