import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface ProductAttributes {
  id: string;
  creatorId: string;
  title: string;
  description?: string;
  price: number;
  currency: 'EUR' | 'USD' | 'GBP';
  type: 'digital' | 'physical';
  fileS3Keys: string[];
  stock?: number;
  available: boolean;
  discountCode?: string;
  discountValue?: number;
  discountType?: 'fixed' | 'percentage';
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

export interface ProductCreationAttributes
  extends Optional<ProductAttributes, 'id' | 'fileS3Keys' | 'available'> {}

export class ProductModel
  extends Model<ProductAttributes, ProductCreationAttributes>
  implements ProductAttributes
{
  declare id: string;
  declare creatorId: string;
  declare title: string;
  declare description?: string;
  declare price: number;
  declare currency: 'EUR' | 'USD' | 'GBP';
  declare type: 'digital' | 'physical';
  declare fileS3Keys: string[];
  declare stock?: number;
  declare available: boolean;
  declare discountCode?: string;
  declare discountValue?: number;
  declare discountType?: 'fixed' | 'percentage';
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;
}

export function initProduct(sequelize: Sequelize): void {
  ProductModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      creatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'CreatorProfiles', key: 'id' },
      },
      title: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      currency: { type: DataTypes.ENUM('EUR', 'USD', 'GBP'), allowNull: false },
      type: { type: DataTypes.ENUM('digital', 'physical'), allowNull: false },
      fileS3Keys: { type: DataTypes.JSONB, defaultValue: [] },
      stock: { type: DataTypes.INTEGER, allowNull: true },
      available: { type: DataTypes.BOOLEAN, defaultValue: true },
      discountCode: { type: DataTypes.STRING, allowNull: true },
      discountValue: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      discountType: { type: DataTypes.ENUM('fixed', 'percentage'), allowNull: true },
    },
    {
      sequelize,
      tableName: 'Products',
      paranoid: true,
      timestamps: true,
    }
  );
}
