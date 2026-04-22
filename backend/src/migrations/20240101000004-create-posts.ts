import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('Posts', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    creatorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'CreatorProfiles', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    title: { type: DataTypes.STRING, allowNull: false },
    body: { type: DataTypes.TEXT, allowNull: false },
    mediaS3Keys: { type: DataTypes.JSONB, defaultValue: [] },
    visibility: {
      type: DataTypes.ENUM('public', 'supporters_only', 'tier'),
      defaultValue: 'public',
    },
    requiredTierId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'SubscriptionTiers', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    status: {
      type: DataTypes.ENUM('draft', 'scheduled', 'published'),
      defaultValue: 'draft',
    },
    scheduledAt: { type: DataTypes.DATE, allowNull: true },
    publishedAt: { type: DataTypes.DATE, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
    deletedAt: { type: DataTypes.DATE, allowNull: true },
  });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('Posts');
}
