import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('Donations', {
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
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: { type: DataTypes.STRING(3), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: true },
    stripePaymentIntentId: { type: DataTypes.STRING, allowNull: true, unique: true },
    paypalOrderId: { type: DataTypes.STRING, allowNull: true, unique: true },
    provider: { type: DataTypes.ENUM('stripe', 'paypal'), defaultValue: 'stripe' },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
  });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('Donations');
}
