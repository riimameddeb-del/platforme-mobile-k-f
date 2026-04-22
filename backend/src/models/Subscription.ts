import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface SubscriptionAttributes {
  id: string;
  supporterId: string;
  tierId: string;
  stripeSubscriptionId?: string;
  status: 'active' | 'past_due' | 'cancelled' | 'expired';
  currentPeriodEnd?: Date;
  cancelledAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SubscriptionCreationAttributes
  extends Optional<SubscriptionAttributes, 'id' | 'status'> {}

export class SubscriptionModel
  extends Model<SubscriptionAttributes, SubscriptionCreationAttributes>
  implements SubscriptionAttributes
{
  declare id: string;
  declare supporterId: string;
  declare tierId: string;
  declare stripeSubscriptionId?: string;
  declare status: 'active' | 'past_due' | 'cancelled' | 'expired';
  declare currentPeriodEnd?: Date;
  declare cancelledAt?: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initSubscription(sequelize: Sequelize): void {
  SubscriptionModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      supporterId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      tierId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'SubscriptionTiers', key: 'id' },
      },
      stripeSubscriptionId: { type: DataTypes.STRING, allowNull: true, unique: true },
      status: {
        type: DataTypes.ENUM('active', 'past_due', 'cancelled', 'expired'),
        defaultValue: 'active',
      },
      currentPeriodEnd: { type: DataTypes.DATE, allowNull: true },
      cancelledAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      tableName: 'Subscriptions',
      timestamps: true,
    }
  );
}
