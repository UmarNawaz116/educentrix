import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface CourseAttributes {
  id: string;
  code: string;
  title: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CourseCreationAttributes
  extends Optional<CourseAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Course extends Model<CourseAttributes, CourseCreationAttributes> implements CourseAttributes {
  declare id: string;
  declare code: string;
  declare title: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Course.hasMany(models.Section, { foreignKey: 'courseId', as: 'sections' });
  }
}

Course.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    code: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
  },
  { sequelize, modelName: 'Course', tableName: 'Courses' },
);

export default Course;

