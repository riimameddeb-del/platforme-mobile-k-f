import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface DonationAttributes {
  id: string;
  supporterId: string;
  creatorId: string;
  transactionId?: string;
  amount: number;
  currency: string;
  message?: string;
  stripePaymentIntentId?: string;
  paypalOrderId?: string;
  provider: 'stripe' | 'paypal';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DonationCreationAttributes
  extends Optional<DonationAttributes, 'id' | 'provider'> {}

export class DonationModel
  extends Model<DonationAttributes, DonationCreationAttributes>
  implements DonationAttributes
{
  declare id: string;
  declare supporterId: string;
  declare creatorId: string;
  declare transactionId?: string;
  declare amount: number;
  declare currency: string;
  declare message?: string;
  declare stripePaymentIntentId?: string;
  declare paypalOrderId?: string;
  declare provider: 'stripe' | 'paypal';
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initDonation(sequelize: Sequelize): void {
  DonationModel.init(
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
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      currency: { type: DataTypes.STRING(3), allowNull: false },
      message: { type: DataTypes.TEXT, allowNull: true },
      stripePaymentIntentId: { type: DataTypes.STRING, allowNull: true, unique: true },
      paypalOrderId: { type: DataTypes.STRING, allowNull: true, unique: true },
      provider: { type: DataTypes.ENUM('stripe', 'paypal'), defaultValue: 'stripe' },
    },
    {
      sequelize,
      tableName: 'Donations',
      timestamps: true,
    }
  );
}
