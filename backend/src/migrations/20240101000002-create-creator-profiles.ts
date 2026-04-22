import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('CreatorProfiles', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'Users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    displayName: { type: DataTypes.STRING, allowNull: false },
    bio: { type: DataTypes.TEXT, allowNull: true },
    avatarS3Key: { type: DataTypes.STRING, allowNull: true },
    bannerS3Key: { type: DataTypes.STRING, allowNull: true },
    socialLinks: { type: DataTypes.JSONB, defaultValue: {} },
    isPrivate: { type: DataTypes.BOOLEAN, defaultValue: false },
    commissionsEnabled: { type: DataTypes.BOOLEAN, defaultValue: false },
    currency: { type: DataTypes.ENUM('EUR', 'USD', 'GBP'), defaultValue: 'EUR' },
    thankYouMessage: { type: DataTypes.TEXT, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
  });
  await queryInterface.addIndex('CreatorProfiles', ['slug'], { unique: true });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('CreatorProfiles');
}
