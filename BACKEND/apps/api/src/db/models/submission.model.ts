import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface SubmissionAttributes {
  id: string;
  assessmentId: string;
  studentId: string;
  fileUrl: string;
  filePublicId: string;
  submittedAt: Date;
  isLate: boolean;
  marks: number | null;
  feedback: string | null;
  gradedAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SubmissionCreationAttributes
  extends Optional<
    SubmissionAttributes,
    'id' | 'isLate' | 'marks' | 'feedback' | 'gradedAt' | 'createdAt' | 'updatedAt'
  > {}

class Submission
  extends Model<SubmissionAttributes, SubmissionCreationAttributes>
  implements SubmissionAttributes
{
  declare id: string;
  declare assessmentId: string;
  declare studentId: string;
  declare fileUrl: string;
  declare filePublicId: string;
  declare submittedAt: Date;
  declare isLate: boolean;
  declare marks: number | null;
  declare feedback: string | null;
  declare gradedAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Submission.belongsTo(models.Assessment, { foreignKey: 'assessmentId', as: 'assessment' });
    Submission.belongsTo(models.User,       { foreignKey: 'studentId',    as: 'student' });
  }
}

Submission.init(
  {
    id:           { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    assessmentId: { type: DataTypes.UUID, allowNull: false },
    studentId:    { type: DataTypes.UUID, allowNull: false },
    fileUrl:      { type: DataTypes.TEXT, allowNull: false },
    filePublicId: { type: DataTypes.TEXT, allowNull: false },
    submittedAt:  { type: DataTypes.DATE, allowNull: false },
    isLate:       { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    marks:        { type: DataTypes.DECIMAL(6, 2), allowNull: true },
    feedback:     { type: DataTypes.TEXT, allowNull: true },
    gradedAt:     { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, modelName: 'Submission', tableName: 'Submissions' },
);

export default Submission;

