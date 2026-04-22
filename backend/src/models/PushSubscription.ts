import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface PushSubscriptionAttributes {
  id: string;
  userId: string;
  platform: 'native' | 'web';
  token?: string;
  vapidSubscription?: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PushSubscriptionCreationAttributes
  extends Optional<PushSubscriptionAttributes, 'id'> {}

export class PushSubscriptionModel
  extends Model<PushSubscriptionAttributes, PushSubscriptionCreationAttributes>
  implements PushSubscriptionAttributes
{
  declare id: string;
  declare userId: string;
  declare platform: 'native' | 'web';
  declare token?: string;
  declare vapidSubscription?: Record<string, unknown>;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initPushSubscription(sequelize: Sequelize): void {
  PushSubscriptionModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      platform: { type: DataTypes.ENUM('native', 'web'), allowNull: false },
      token: { type: DataTypes.TEXT, allowNull: true },
      vapidSubscription: { type: DataTypes.JSONB, allowNull: true },
    },
    {
      sequelize,
      tableName: 'PushSubscriptions',
      timestamps: true,
    }
  );
}
