import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('SubscriptionTiers', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    creatorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'CreatorProfiles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    monthlyPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.ENUM('EUR', 'USD', 'GBP'), allowNull: false },
    benefits: { type: DataTypes.JSONB, defaultValue: [] },
    stripePriceId: { type: DataTypes.STRING, allowNull: true, unique: true },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
  });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('SubscriptionTiers');
}
