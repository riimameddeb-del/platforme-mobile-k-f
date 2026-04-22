import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('FinancingGoals', {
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
    targetAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currentAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    currency: { type: DataTypes.ENUM('EUR', 'USD', 'GBP'), allowNull: false },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
    deadline: { type: DataTypes.DATE, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
  });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('FinancingGoals');
}
