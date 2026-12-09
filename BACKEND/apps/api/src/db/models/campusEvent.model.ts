import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface CampusEventAttributes {
  id: string;
  createdBy: string;
  title: string;
  category: 'event' | 'society' | 'webinar' | 'seminar';
  description: string | null;
  venue: string;
  eventDate: Date;
  posterUrl: string | null;
  posterPublicId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CampusEventCreationAttributes
  extends Optional<
    CampusEventAttributes,
    'id' | 'description' | 'posterUrl' | 'posterPublicId' | 'createdAt' | 'updatedAt'
  > {}

class CampusEvent
  extends Model<CampusEventAttributes, CampusEventCreationAttributes>
  implements CampusEventAttributes
{
  declare id: string;
  declare createdBy: string;
  declare title: string;
  declare category: 'event' | 'society' | 'webinar' | 'seminar';
  declare description: string | null;
  declare venue: string;
  declare eventDate: Date;
  declare posterUrl: string | null;
  declare posterPublicId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    CampusEvent.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
  }
}

CampusEvent.init(
  {
    id:             { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    createdBy:      { type: DataTypes.UUID, allowNull: false },
    title:          { type: DataTypes.STRING(200), allowNull: false },
    category:       { type: DataTypes.ENUM('event', 'society', 'webinar', 'seminar'), allowNull: false },
    description:    { type: DataTypes.TEXT, allowNull: true },
    venue:          { type: DataTypes.STRING(200), allowNull: false },
    eventDate:      { type: DataTypes.DATE, allowNull: false },
    posterUrl:      { type: DataTypes.TEXT, allowNull: true },
    posterPublicId: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, modelName: 'CampusEvent', tableName: 'CampusEvents' },
);

export default CampusEvent;

