import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface ParticipationScoreAttributes {
  id: string;
  studentId: string;
  sectionId: string;
  weekStart: string;
  score: number;
  enteredBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ParticipationScoreCreationAttributes
  extends Optional<ParticipationScoreAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class ParticipationScore
  extends Model<ParticipationScoreAttributes, ParticipationScoreCreationAttributes>
  implements ParticipationScoreAttributes
{
  declare id: string;
  declare studentId: string;
  declare sectionId: string;
  declare weekStart: string;
  declare score: number;
  declare enteredBy: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    ParticipationScore.belongsTo(models.User,    { foreignKey: 'studentId', as: 'student' });
    ParticipationScore.belongsTo(models.User,    { foreignKey: 'enteredBy', as: 'enteredByUser' });
    ParticipationScore.belongsTo(models.Section, { foreignKey: 'sectionId', as: 'section' });
  }
}

ParticipationScore.init(
  {
    id:        { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    sectionId: { type: DataTypes.UUID, allowNull: false },
    weekStart: { type: DataTypes.DATEONLY, allowNull: false },
    score:     { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0, max: 100 } },
    enteredBy: { type: DataTypes.UUID, allowNull: false },
  },
  { sequelize, modelName: 'ParticipationScore', tableName: 'ParticipationScores' },
);

export default ParticipationScore;

