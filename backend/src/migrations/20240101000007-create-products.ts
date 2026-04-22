import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('Products', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    creatorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'CreatorProfiles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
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
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
    deletedAt: { type: DataTypes.DATE, allowNull: true },
  });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('Products');
}
