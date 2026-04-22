import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface NotificationAttributes {
  id: string;
  userId: string;
  type: 'donation' | 'subscription' | 'order' | 'commission' | 'post' | 'payment_failure';
  title: string;
  body: string;
  read: boolean;
  metadata: Record<string, unknown>;
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface NotificationCreationAttributes
  extends Optional<NotificationAttributes, 'id' | 'read' | 'metadata'> {}

export class NotificationModel
  extends Model<NotificationAttributes, NotificationCreationAttributes>
  implements NotificationAttributes
{
  declare id: string;
  declare userId: string;
  declare type: 'donation' | 'subscription' | 'order' | 'commission' | 'post' | 'payment_failure';
  declare title: string;
  declare body: string;
  declare read: boolean;
  declare metadata: Record<string, unknown>;
  declare expiresAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initNotification(sequelize: Sequelize): void {
  NotificationModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      type: {
        type: DataTypes.ENUM('donation', 'subscription', 'order', 'commission', 'post', 'payment_failure'),
        allowNull: false,
      },
      title: { type: DataTypes.STRING, allowNull: false },
      body: { type: DataTypes.TEXT, allowNull: false },
      read: { type: DataTypes.BOOLEAN, defaultValue: false },
      metadata: { type: DataTypes.JSONB, defaultValue: {} },
      expiresAt: { type: DataTypes.DATE, allowNull: false },
    },
    {
      sequelize,
      tableName: 'Notifications',
      timestamps: true,
    }
  );
}
