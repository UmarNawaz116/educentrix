import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface MaterialAttributes {
  id: string;
  sectionId: string;
  uploadedBy: string;
  title: string;
  fileUrl: string;
  filePublicId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface MaterialCreationAttributes
  extends Optional<MaterialAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class Material
  extends Model<MaterialAttributes, MaterialCreationAttributes>
  implements MaterialAttributes
{
  declare id: string;
  declare sectionId: string;
  declare uploadedBy: string;
  declare title: string;
  declare fileUrl: string;
  declare filePublicId: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    Material.belongsTo(models.Section, { foreignKey: 'sectionId',  as: 'section' });
    Material.belongsTo(models.User,    { foreignKey: 'uploadedBy', as: 'uploader' });
  }
}

Material.init(
  {
    id:           { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sectionId:    { type: DataTypes.UUID, allowNull: false },
    uploadedBy:   { type: DataTypes.UUID, allowNull: false },
    title:        { type: DataTypes.STRING(200), allowNull: false },
    fileUrl:      { type: DataTypes.TEXT, allowNull: false },
    filePublicId: { type: DataTypes.TEXT, allowNull: false },
  },
  { sequelize, modelName: 'Material', tableName: 'Materials' },
);

export default Material;

