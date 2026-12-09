import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../sequelize.js';

export interface XpTransactionAttributes {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  sourceType: string;
  sourceId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface XpTransactionCreationAttributes
  extends Optional<XpTransactionAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

class XpTransaction
  extends Model<XpTransactionAttributes, XpTransactionCreationAttributes>
  implements XpTransactionAttributes
{
  declare id: string;
  declare userId: string;
  declare amount: number;
  declare reason: string;
  declare sourceType: string;
  declare sourceId: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  static associate(models: Record<string, any>): void {
    XpTransaction.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
  }
}

XpTransaction.init(
  {
    id:         { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId:     { type: DataTypes.UUID, allowNull: false },
    amount:     { type: DataTypes.INTEGER, allowNull: false },
    reason:     { type: DataTypes.TEXT, allowNull: false },
    sourceType: { type: DataTypes.STRING(50), allowNull: false },
    sourceId:   { type: DataTypes.UUID, allowNull: false },
  },
  { sequelize, modelName: 'XpTransaction', tableName: 'XpTransactions' },
);

export default XpTransaction;

