import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface WithdrawalAttributes {
  id: string;
  creatorId: string;
  transactionId?: string;
  amount: number;
  platformFee: number;
  currency: string;
  ibanEncrypted: string;
  status: 'pending' | 'approved' | 'processing' | 'completed' | 'rejected';
  stripePayoutId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface WithdrawalCreationAttributes
  extends Optional<WithdrawalAttributes, 'id' | 'platformFee' | 'status'> {}

export class WithdrawalModel
  extends Model<WithdrawalAttributes, WithdrawalCreationAttributes>
  implements WithdrawalAttributes
{
  declare id: string;
  declare creatorId: string;
  declare transactionId?: string;
  declare amount: number;
  declare platformFee: number;
  declare currency: string;
  declare ibanEncrypted: string;
  declare status: 'pending' | 'approved' | 'processing' | 'completed' | 'rejected';
  declare stripePayoutId?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initWithdrawal(sequelize: Sequelize): void {
  WithdrawalModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      creatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      transactionId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'Transactions', key: 'id' },
      },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      platformFee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
      currency: { type: DataTypes.STRING(3), allowNull: false },
      ibanEncrypted: { type: DataTypes.TEXT, allowNull: false },
      status: {
        type: DataTypes.ENUM('pending', 'approved', 'processing', 'completed', 'rejected'),
        defaultValue: 'pending',
      },
      stripePayoutId: { type: DataTypes.STRING, allowNull: true },
    },
    {
      sequelize,
      tableName: 'Withdrawals',
      timestamps: true,
    }
  );
}
