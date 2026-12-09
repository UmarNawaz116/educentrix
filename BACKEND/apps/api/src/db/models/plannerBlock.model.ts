import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface PlannerBlockAttributes {
  id: string;
  userId: string;
  title: string;
  startAt: Date;
  endAt: Date;
  completedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PlannerBlockCreationAttributes
  extends Optional<PlannerBlockAttributes, 'id' | 'completedAt' | 'createdAt' | 'updatedAt'> {}

class PlannerBlock
  extends Model<PlannerBlockAttributes, PlannerBlockCreationAttributes>
  implements PlannerBlockAttributes
{
  declare id: string;
  declare userId: string;
  declare title: string;
  declare startAt: Date;
  declare endAt: Date;
  declare completedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    PlannerBlock.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

PlannerBlock.init(
  {
    id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId:      { type: DataTypes.UUID, allowNull: false },
    title:       { type: DataTypes.STRING(200), allowNull: false },
    startAt:     { type: DataTypes.DATE, allowNull: false },
    endAt:       { type: DataTypes.DATE, allowNull: false },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, modelName: 'PlannerBlock', tableName: 'PlannerBlocks' },
);

export default PlannerBlock;

