import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface CommissionAttributes {
  id: string;
  supporterId: string;
  creatorId: string;
  transactionId?: string;
  description: string;
  price?: number;
  currency: 'EUR' | 'USD' | 'GBP';
  status: 'pending' | 'accepted' | 'in_progress' | 'delivered' | 'completed' | 'rejected';
  paymentRequired: boolean;
  stripePaymentIntentId?: string;
  deadline?: Date;
  fileS3Keys: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CommissionCreationAttributes
  extends Optional<CommissionAttributes, 'id' | 'currency' | 'status' | 'paymentRequired' | 'fileS3Keys'> {}

export class CommissionModel
  extends Model<CommissionAttributes, CommissionCreationAttributes>
  implements CommissionAttributes
{
  declare id: string;
  declare supporterId: string;
  declare creatorId: string;
  declare transactionId?: string;
  declare description: string;
  declare price?: number;
  declare currency: 'EUR' | 'USD' | 'GBP';
  declare status: 'pending' | 'accepted' | 'in_progress' | 'delivered' | 'completed' | 'rejected';
  declare paymentRequired: boolean;
  declare stripePaymentIntentId?: string;
  declare deadline?: Date;
  declare fileS3Keys: string[];
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initCommission(sequelize: Sequelize): void {
  CommissionModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      supporterId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      creatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'CreatorProfiles', key: 'id' },
      },
      transactionId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'Transactions', key: 'id' },
      },
      description: { type: DataTypes.TEXT, allowNull: false },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      currency: { type: DataTypes.ENUM('EUR', 'USD', 'GBP'), defaultValue: 'EUR' },
      status: {
        type: DataTypes.ENUM('pending', 'accepted', 'in_progress', 'delivered', 'completed', 'rejected'),
        defaultValue: 'pending',
      },
      paymentRequired: { type: DataTypes.BOOLEAN, defaultValue: false },
      stripePaymentIntentId: { type: DataTypes.STRING, allowNull: true },
      deadline: { type: DataTypes.DATE, allowNull: true },
      fileS3Keys: { type: DataTypes.JSONB, defaultValue: [] },
    },
    {
      sequelize,
      tableName: 'Commissions',
      timestamps: true,
    }
  );
}
