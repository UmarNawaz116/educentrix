import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface SectionAttributes {
  id: string;
  courseId: string;
  teacherId: string;
  name: string;
  semester: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SectionCreationAttributes
  extends Optional<SectionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Section extends Model<SectionAttributes, SectionCreationAttributes> implements SectionAttributes {
  declare id: string;
  declare courseId: string;
  declare teacherId: string;
  declare name: string;
  declare semester: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Section.belongsTo(models.Course, { foreignKey: 'courseId', as: 'course' });
    Section.belongsTo(models.User,   { foreignKey: 'teacherId', as: 'teacher' });
    Section.hasMany(models.Enrollment,         { foreignKey: 'sectionId', as: 'enrollments' });
    Section.hasMany(models.TimetableSlot,      { foreignKey: 'sectionId', as: 'timetableSlots' });
    Section.hasMany(models.Assessment,         { foreignKey: 'sectionId', as: 'assessments' });
    Section.hasMany(models.Material,           { foreignKey: 'sectionId', as: 'materials' });
    Section.hasMany(models.ParticipationScore, { foreignKey: 'sectionId', as: 'participationScores' });
    Section.hasMany(models.SchedulerLog,       { foreignKey: 'sectionId', as: 'schedulerLogs' });
    Section.belongsToMany(models.User, {
      through: models.Enrollment,
      foreignKey: 'sectionId',
      otherKey: 'studentId',
      as: 'students',
    });
  }
}

Section.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    courseId: { type: DataTypes.UUID, allowNull: false },
    teacherId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(50), allowNull: false },
    semester: { type: DataTypes.STRING(20), allowNull: false },
  },
  { sequelize, modelName: 'Section', tableName: 'Sections' },
);

export default Section;

