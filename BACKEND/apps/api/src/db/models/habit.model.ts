import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface HabitAttributes {
  id: string;
  userId: string;
  name: string;
  scheduleDays: number[];
  archivedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface HabitCreationAttributes
  extends Optional<HabitAttributes, 'id' | 'scheduleDays' | 'archivedAt' | 'createdAt' | 'updatedAt'> {}

class Habit extends Model<HabitAttributes, HabitCreationAttributes> implements HabitAttributes {
  declare id: string;
  declare userId: string;
  declare name: string;
  declare scheduleDays: number[];
  declare archivedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Habit.belongsTo(models.User,     { foreignKey: 'userId',  as: 'user' });
    Habit.hasMany  (models.HabitLog, { foreignKey: 'habitId', as: 'logs' });
  }
}

Habit.init(
  {
    id:         { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId:     { type: DataTypes.UUID, allowNull: false },
    name:       { type: DataTypes.STRING(150), allowNull: false },
    scheduleDays: {
      type: DataTypes.ARRAY(DataTypes.INTEGER),
      allowNull: false,
      defaultValue: [0, 1, 2, 3, 4, 5, 6],
    },
    archivedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, modelName: 'Habit', tableName: 'Habits' },
);

export default Habit;

