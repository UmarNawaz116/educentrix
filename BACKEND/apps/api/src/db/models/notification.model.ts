import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface NotificationAttributes {
  id: string;
  userId: string;
  type: 'academic' | 'campus';
  title: string;
  body: string;
  referenceType: string | null;
  referenceId: string | null;
  dedupeKey: string;
  readAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NotificationCreationAttributes
  extends Optional<
    NotificationAttributes,
    'id' | 'referenceType' | 'referenceId' | 'readAt' | 'createdAt' | 'updatedAt'
  > {}

class Notification
  extends Model<NotificationAttributes, NotificationCreationAttributes>
  implements NotificationAttributes
{
  declare id: string;
  declare userId: string;
  declare type: 'academic' | 'campus';
  declare title: string;
  declare body: string;
  declare referenceType: string | null;
  declare referenceId: string | null;
  declare dedupeKey: string;
  declare readAt: Date | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Notification.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

Notification.init(
  {
    id:            { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId:        { type: DataTypes.UUID, allowNull: false },
    type:          { type: DataTypes.ENUM('academic', 'campus'), allowNull: false },
    title:         { type: DataTypes.STRING(200), allowNull: false },
    body:          { type: DataTypes.TEXT, allowNull: false },
    referenceType: { type: DataTypes.STRING(50), allowNull: true },
    referenceId:   { type: DataTypes.UUID, allowNull: true },
    dedupeKey:     { type: DataTypes.STRING(255), allowNull: false, unique: true },
    readAt:        { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, modelName: 'Notification', tableName: 'Notifications' },
);

export default Notification;

