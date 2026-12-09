import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface QuizRecordAttributes {
  id: string;
  assessmentId: string;
  studentId: string;
  attended: boolean;
  score: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface QuizRecordCreationAttributes
  extends Optional<QuizRecordAttributes, 'id' | 'attended' | 'score' | 'createdAt' | 'updatedAt'> {}

class QuizRecord
  extends Model<QuizRecordAttributes, QuizRecordCreationAttributes>
  implements QuizRecordAttributes
{
  declare id: string;
  declare assessmentId: string;
  declare studentId: string;
  declare attended: boolean;
  declare score: number | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    QuizRecord.belongsTo(models.Assessment, { foreignKey: 'assessmentId', as: 'assessment' });
    QuizRecord.belongsTo(models.User,       { foreignKey: 'studentId',    as: 'student' });
  }
}

QuizRecord.init(
  {
    id:           { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    assessmentId: { type: DataTypes.UUID, allowNull: false },
    studentId:    { type: DataTypes.UUID, allowNull: false },
    attended:     { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    score:        { type: DataTypes.DECIMAL(6, 2), allowNull: true },
  },
  { sequelize, modelName: 'QuizRecord', tableName: 'QuizRecords' },
);

export default QuizRecord;

