import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface OrderAttributes {
  id: string;
  supporterId: string;
  productId: string;
  transactionId?: string;
  amount: number;
  currency: string;
  shippingAddress?: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OrderCreationAttributes extends Optional<OrderAttributes, 'id'> {}

export class OrderModel extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
  declare id: string;
  declare supporterId: string;
  declare productId: string;
  declare transactionId?: string;
  declare amount: number;
  declare currency: string;
  declare shippingAddress?: Record<string, unknown>;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initOrder(sequelize: Sequelize): void {
  OrderModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      supporterId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      productId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Products', key: 'id' },
      },
      transactionId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'Transactions', key: 'id' },
      },
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      currency: { type: DataTypes.STRING(3), allowNull: false },
      shippingAddress: { type: DataTypes.JSONB, allowNull: true },
    },
    {
      sequelize,
      tableName: 'Orders',
      timestamps: true,
    }
  );
}
