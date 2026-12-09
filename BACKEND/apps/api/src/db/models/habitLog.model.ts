import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface HabitLogAttributes {
  id: string;
  habitId: string;
  date: string;
  status: 'COMPLETED' | 'MISSED';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface HabitLogCreationAttributes
  extends Optional<HabitLogAttributes, 'id' | 'status' | 'createdAt' | 'updatedAt'> {}

class HabitLog
  extends Model<HabitLogAttributes, HabitLogCreationAttributes>
  implements HabitLogAttributes
{
  declare id: string;
  declare habitId: string;
  declare date: string;
  declare status: 'COMPLETED' | 'MISSED';
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    HabitLog.belongsTo(models.Habit, { foreignKey: 'habitId', as: 'habit' });
  }
}

HabitLog.init(
  {
    id:      { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    habitId: { type: DataTypes.UUID, allowNull: false },
    date:    { type: DataTypes.DATEONLY, allowNull: false },
    status:  {
      type: DataTypes.ENUM('COMPLETED', 'MISSED'),
      allowNull: false,
      defaultValue: 'COMPLETED',
    },
  },
  { sequelize, modelName: 'HabitLog', tableName: 'HabitLogs' },
);

export default HabitLog;

