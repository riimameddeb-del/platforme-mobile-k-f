import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface TransactionAttributes {
  id: string;
  userId: string;
  type: 'donation' | 'order' | 'subscription' | 'commission' | 'withdrawal';
  amount: number;
  platformFee: number;
  currency: string;
  stripeEventId?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TransactionCreationAttributes
  extends Optional<TransactionAttributes, 'id' | 'platformFee' | 'status'> {}

export class TransactionModel
  extends Model<TransactionAttributes, TransactionCreationAttributes>
  implements TransactionAttributes
{
  declare id: string;
  declare userId: string;
  declare type: 'donation' | 'order' | 'subscription' | 'commission' | 'withdrawal';
  declare amount: number;
  declare platformFee: number;
  declare currency: string;
  declare stripeEventId?: string;
  declare status: 'pending' | 'completed' | 'failed' | 'refunded';
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initTransaction(sequelize: Sequelize): void {
  TransactionModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      type: {
        type: DataTypes.ENUM('donation', 'order', 'subscription', 'commission', 'withdrawal'),
        allowNull: false,
      },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      platformFee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
      currency: { type: DataTypes.STRING(3), allowNull: false },
      stripeEventId: { type: DataTypes.STRING, allowNull: true, unique: true },
      status: {
        type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
        defaultValue: 'pending',
      },
    },
    {
      sequelize,
      tableName: 'Transactions',
      timestamps: true,
    }
  );
}
