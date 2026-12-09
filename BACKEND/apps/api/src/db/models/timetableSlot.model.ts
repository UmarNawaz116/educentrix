import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface TimetableSlotAttributes {
  id: string;
  sectionId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TimetableSlotCreationAttributes
  extends Optional<TimetableSlotAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class TimetableSlot
  extends Model<TimetableSlotAttributes, TimetableSlotCreationAttributes>
  implements TimetableSlotAttributes
{
  declare id: string;
  declare sectionId: string;
  declare dayOfWeek: number;
  declare startTime: string;
  declare endTime: string;
  declare room: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    TimetableSlot.belongsTo(models.Section, { foreignKey: 'sectionId', as: 'section' });
  }
}

TimetableSlot.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sectionId: { type: DataTypes.UUID, allowNull: false },
    dayOfWeek: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 0, max: 6 },
    },
    startTime: { type: DataTypes.TIME, allowNull: false },
    endTime:   { type: DataTypes.TIME, allowNull: false },
    room:      { type: DataTypes.STRING(50), allowNull: false },
  },
  { sequelize, modelName: 'TimetableSlot', tableName: 'TimetableSlots' },
);

export default TimetableSlot;

