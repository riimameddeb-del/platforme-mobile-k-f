import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface SubscriptionTierAttributes {
  id: string;
  creatorId: string;
  name: string;
  description?: string;
  monthlyPrice: number;
  currency: 'EUR' | 'USD' | 'GBP';
  benefits: string[];
  stripePriceId?: string;
  sortOrder: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SubscriptionTierCreationAttributes
  extends Optional<SubscriptionTierAttributes, 'id' | 'benefits' | 'sortOrder'> {}

export class SubscriptionTierModel
  extends Model<SubscriptionTierAttributes, SubscriptionTierCreationAttributes>
  implements SubscriptionTierAttributes
{
  declare id: string;
  declare creatorId: string;
  declare name: string;
  declare description?: string;
  declare monthlyPrice: number;
  declare currency: 'EUR' | 'USD' | 'GBP';
  declare benefits: string[];
  declare stripePriceId?: string;
  declare sortOrder: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initSubscriptionTier(sequelize: Sequelize): void {
  SubscriptionTierModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      creatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'CreatorProfiles', key: 'id' },
      },
      name: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      monthlyPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      currency: { type: DataTypes.ENUM('EUR', 'USD', 'GBP'), allowNull: false },
      benefits: { type: DataTypes.JSONB, defaultValue: [] },
      stripePriceId: { type: DataTypes.STRING, allowNull: true, unique: true },
      sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
    },
    {
      sequelize,
      tableName: 'SubscriptionTiers',
      timestamps: true,
    }
  );
}
