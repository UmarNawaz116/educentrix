import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface SchedulerLogAttributes {
  id: string;
  sectionId: string;
  teacherId: string;
  assessmentId: string | null;
  proposedDate: Date | null;
  recommendedDates: unknown[];
  chosenDate: Date | null;
  loadAtChoice: number | null;
  overloadWarned: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SchedulerLogCreationAttributes
  extends Optional<
    SchedulerLogAttributes,
    'id' | 'assessmentId' | 'proposedDate' | 'chosenDate' | 'loadAtChoice' | 'overloadWarned' | 'createdAt' | 'updatedAt'
  > {}

class SchedulerLog
  extends Model<SchedulerLogAttributes, SchedulerLogCreationAttributes>
  implements SchedulerLogAttributes
{
  declare id: string;
  declare sectionId: string;
  declare teacherId: string;
  declare assessmentId: string | null;
  declare proposedDate: Date | null;
  declare recommendedDates: unknown[];
  declare chosenDate: Date | null;
  declare loadAtChoice: number | null;
  declare overloadWarned: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    SchedulerLog.belongsTo(models.Section,    { foreignKey: 'sectionId',    as: 'section' });
    SchedulerLog.belongsTo(models.User,       { foreignKey: 'teacherId',    as: 'teacher' });
    SchedulerLog.belongsTo(models.Assessment, { foreignKey: 'assessmentId', as: 'assessment' });
  }
}

SchedulerLog.init(
  {
    id:               { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sectionId:        { type: DataTypes.UUID, allowNull: false },
    teacherId:        { type: DataTypes.UUID, allowNull: false },
    assessmentId:     { type: DataTypes.UUID, allowNull: true },
    proposedDate:     { type: DataTypes.DATE, allowNull: true },
    recommendedDates: { type: DataTypes.JSONB, allowNull: false },
    chosenDate:       { type: DataTypes.DATE, allowNull: true },
    loadAtChoice:     { type: DataTypes.DECIMAL(10, 4), allowNull: true },
    overloadWarned:   { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { sequelize, modelName: 'SchedulerLog', tableName: 'SchedulerLogs' },
);

export default SchedulerLog;

