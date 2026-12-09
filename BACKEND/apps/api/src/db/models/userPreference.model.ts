import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface UserPreferenceAttributes {
  id: string;
  userId: string;
  preferences: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserPreferenceCreationAttributes
  extends Optional<UserPreferenceAttributes, 'id' | 'preferences' | 'createdAt' | 'updatedAt'> {}

class UserPreference
  extends Model<UserPreferenceAttributes, UserPreferenceCreationAttributes>
  implements UserPreferenceAttributes
{
  declare id: string;
  declare userId: string;
  declare preferences: Record<string, unknown>;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    UserPreference.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

UserPreference.init(
  {
    id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId:      { type: DataTypes.UUID, allowNull: false, unique: true },
    preferences: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
  },
  { sequelize, modelName: 'UserPreference', tableName: 'UserPreferences' },
);

export default UserPreference;

