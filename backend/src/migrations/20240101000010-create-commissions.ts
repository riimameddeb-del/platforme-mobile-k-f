import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('Commissions', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    supporterId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'Users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    creatorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'CreatorProfiles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    transactionId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'Transactions', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    description: { type: DataTypes.TEXT, allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    currency: { type: DataTypes.ENUM('EUR', 'USD', 'GBP'), defaultValue: 'EUR' },
    status: {
      type: DataTypes.ENUM('pending', 'accepted', 'in_progress', 'delivered', 'completed', 'rejected'),
      defaultValue: 'pending',
    },
    paymentRequired: { type: DataTypes.BOOLEAN, defaultValue: false },
    stripePaymentIntentId: { type: DataTypes.STRING, allowNull: true },
    deadline: { type: DataTypes.DATE, allowNull: true },
    fileS3Keys: { type: DataTypes.JSONB, defaultValue: [] },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
  });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('Commissions');
}
