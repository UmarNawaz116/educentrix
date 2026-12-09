import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface UserAttributes {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'teacher' | 'student';
  regNo: string | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserCreationAttributes
  extends Optional<UserAttributes, 'id' | 'isActive' | 'regNo' | 'createdAt' | 'updatedAt'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: string;
  declare name: string;
  declare email: string;
  declare passwordHash: string;
  declare role: 'admin' | 'teacher' | 'student';
  declare regNo: string | null;
  declare isActive: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    User.hasMany(models.Section,              { foreignKey: 'teacherId',  as: 'taughtSections' });
    User.hasMany(models.Enrollment,           { foreignKey: 'studentId',  as: 'enrollments' });
    User.hasMany(models.Submission,           { foreignKey: 'studentId',  as: 'submissions' });
    User.hasMany(models.QuizRecord,           { foreignKey: 'studentId',  as: 'quizRecords' });
    User.hasMany(models.Material,             { foreignKey: 'uploadedBy', as: 'uploadedMaterials' });
    User.hasMany(models.ParticipationScore,   { foreignKey: 'studentId',  as: 'participationScores' });
    User.hasMany(models.ParticipationScore,   { foreignKey: 'enteredBy',  as: 'enteredParticipationScores' });
    User.hasMany(models.Habit,                { foreignKey: 'userId',     as: 'habits' });
    User.hasMany(models.PlannerBlock,         { foreignKey: 'userId',     as: 'plannerBlocks' });
    User.hasOne (models.GamificationProfile,  { foreignKey: 'userId',     as: 'gamificationProfile' });
    User.hasMany(models.XpTransaction,        { foreignKey: 'userId',     as: 'xpTransactions' });
    User.hasMany(models.UserBadge,            { foreignKey: 'userId',     as: 'userBadges' });
    User.hasMany(models.CampusEvent,          { foreignKey: 'createdBy',  as: 'campusEvents' });
    User.hasMany(models.Notification,         { foreignKey: 'userId',     as: 'notifications' });
    User.hasOne (models.UserPreference,       { foreignKey: 'userId',     as: 'preferences' });
    User.hasMany(models.RiskSnapshot,         { foreignKey: 'studentId',  as: 'riskSnapshots' });
    User.hasMany(models.Assessment,           { foreignKey: 'createdBy',  as: 'createdAssessments' });
    User.hasMany(models.SchedulerLog,         { foreignKey: 'teacherId',  as: 'schedulerLogs' });
    User.belongsToMany(models.Section, {
      through: models.Enrollment,
      foreignKey: 'studentId',
      otherKey: 'sectionId',
      as: 'enrolledSections',
    });
  }
}

User.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.TEXT, allowNull: false },
    role: { type: DataTypes.ENUM('admin', 'teacher', 'student'), allowNull: false },
    regNo: { type: DataTypes.STRING(50), allowNull: true, unique: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, modelName: 'User', tableName: 'Users' },
);

export default User;

