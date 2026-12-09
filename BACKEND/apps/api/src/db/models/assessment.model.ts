import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface AssessmentAttributes {
  id: string;
  sectionId: string;
  createdBy: string;
  type: 'assignment' | 'quiz' | 'lab' | 'reading';
  title: string;
  description: string | null;
  dueDate: Date;
  maxMarks: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AssessmentCreationAttributes
  extends Optional<AssessmentAttributes, 'id' | 'description' | 'createdAt' | 'updatedAt'> {}

class Assessment
  extends Model<AssessmentAttributes, AssessmentCreationAttributes>
  implements AssessmentAttributes
{
  declare id: string;
  declare sectionId: string;
  declare createdBy: string;
  declare type: 'assignment' | 'quiz' | 'lab' | 'reading';
  declare title: string;
  declare description: string | null;
  declare dueDate: Date;
  declare maxMarks: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Assessment.belongsTo(models.Section, { foreignKey: 'sectionId', as: 'section' });
    Assessment.belongsTo(models.User,    { foreignKey: 'createdBy',  as: 'creator' });
    Assessment.hasMany(models.Submission,  { foreignKey: 'assessmentId', as: 'submissions' });
    Assessment.hasMany(models.QuizRecord,  { foreignKey: 'assessmentId', as: 'quizRecords' });
    Assessment.hasMany(models.SchedulerLog,{ foreignKey: 'assessmentId', as: 'schedulerLogs' });
  }
}

Assessment.init(
  {
    id:          { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sectionId:   { type: DataTypes.UUID, allowNull: false },
    createdBy:   { type: DataTypes.UUID, allowNull: false },
    type:        { type: DataTypes.ENUM('assignment', 'quiz', 'lab', 'reading'), allowNull: false },
    title:       { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    dueDate:     { type: DataTypes.DATE, allowNull: false },
    maxMarks:    { type: DataTypes.DECIMAL(6, 2), allowNull: false },
  },
  { sequelize, modelName: 'Assessment', tableName: 'Assessments' },
);

export default Assessment;

