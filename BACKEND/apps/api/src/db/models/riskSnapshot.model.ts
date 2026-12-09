import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface RiskSnapshotAttributes {
  id: string;
  studentId: string;
  weekStart: string;
  label: 'low' | 'medium' | 'high';
  submissionRate: number;
  lateSubmissionRate: number;
  missedQuizzes: number;
  quizPerformance: number;
  assignmentMarks: number;
  participationScore: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RiskSnapshotCreationAttributes
  extends Optional<RiskSnapshotAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class RiskSnapshot
  extends Model<RiskSnapshotAttributes, RiskSnapshotCreationAttributes>
  implements RiskSnapshotAttributes
{
  declare id: string;
  declare studentId: string;
  declare weekStart: string;
  declare label: 'low' | 'medium' | 'high';
  declare submissionRate: number;
  declare lateSubmissionRate: number;
  declare missedQuizzes: number;
  declare quizPerformance: number;
  declare assignmentMarks: number;
  declare participationScore: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    RiskSnapshot.belongsTo(models.User, { foreignKey: 'studentId', as: 'student' });
  }
}

RiskSnapshot.init(
  {
    id:                 { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId:          { type: DataTypes.UUID, allowNull: false },
    weekStart:          { type: DataTypes.DATEONLY, allowNull: false },
    label:              { type: DataTypes.ENUM('low', 'medium', 'high'), allowNull: false },
    submissionRate:     { type: DataTypes.DECIMAL(5, 2), allowNull: false },
    lateSubmissionRate: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
    missedQuizzes:      { type: DataTypes.DECIMAL(5, 2), allowNull: false },
    quizPerformance:    { type: DataTypes.DECIMAL(5, 2), allowNull: false },
    assignmentMarks:    { type: DataTypes.DECIMAL(5, 2), allowNull: false },
    participationScore: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  },
  { sequelize, modelName: 'RiskSnapshot', tableName: 'RiskSnapshots' },
);

export default RiskSnapshot;

