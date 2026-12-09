import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface EnrollmentAttributes {
  id: string;
  studentId: string;
  sectionId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EnrollmentCreationAttributes
  extends Optional<EnrollmentAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Enrollment
  extends Model<EnrollmentAttributes, EnrollmentCreationAttributes>
  implements EnrollmentAttributes
{
  declare id: string;
  declare studentId: string;
  declare sectionId: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Enrollment.belongsTo(models.User,    { foreignKey: 'studentId', as: 'student' });
    Enrollment.belongsTo(models.Section, { foreignKey: 'sectionId', as: 'section' });
  }
}

Enrollment.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    studentId: { type: DataTypes.UUID, allowNull: false },
    sectionId: { type: DataTypes.UUID, allowNull: false },
  },
  { sequelize, modelName: 'Enrollment', tableName: 'Enrollments' },
);

export default Enrollment;

