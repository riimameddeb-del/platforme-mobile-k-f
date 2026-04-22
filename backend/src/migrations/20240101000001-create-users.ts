import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('Users', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: true },
    role: { type: DataTypes.ENUM('supporter', 'creator', 'admin'), allowNull: false, defaultValue: 'supporter' },
    emailVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
    verificationToken: { type: DataTypes.STRING, allowNull: true },
    verificationExpiry: { type: DataTypes.DATE, allowNull: true },
    oauthProvider: { type: DataTypes.STRING, allowNull: true },
    oauthId: { type: DataTypes.STRING, allowNull: true },
    locale: { type: DataTypes.ENUM('fr', 'en', 'ar'), defaultValue: 'en' },
    notifEmail: { type: DataTypes.BOOLEAN, defaultValue: true },
    notifPush: { type: DataTypes.BOOLEAN, defaultValue: true },
    suspended: { type: DataTypes.BOOLEAN, defaultValue: false },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
    deletedAt: { type: DataTypes.DATE, allowNull: true },
  });
  await queryInterface.addIndex('Users', ['email']);
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('Users');
}
