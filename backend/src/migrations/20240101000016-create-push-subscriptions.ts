import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('PushSubscriptions', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'Users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    platform: { type: DataTypes.ENUM('native', 'web'), allowNull: false },
    token: { type: DataTypes.TEXT, allowNull: true },
    vapidSubscription: { type: DataTypes.JSONB, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
  });
  await queryInterface.addIndex('PushSubscriptions', ['userId', 'platform']);
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('PushSubscriptions');
}
