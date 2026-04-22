import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface UserAttributes {
  id: string;
  email: string;
  passwordHash?: string;
  role: 'supporter' | 'creator' | 'admin';
  emailVerified: boolean;
  verificationToken?: string;
  verificationExpiry?: Date;
  oauthProvider?: string;
  oauthId?: string;
  locale: 'fr' | 'en' | 'ar';
  notifEmail: boolean;
  notifPush: boolean;
  suspended: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

export interface UserCreationAttributes
  extends Optional<UserAttributes, 'id' | 'emailVerified' | 'locale' | 'notifEmail' | 'notifPush' | 'suspended'> {}

export class UserModel extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: string;
  declare email: string;
  declare passwordHash?: string;
  declare role: 'supporter' | 'creator' | 'admin';
  declare emailVerified: boolean;
  declare verificationToken?: string;
  declare verificationExpiry?: Date;
  declare oauthProvider?: string;
  declare oauthId?: string;
  declare locale: 'fr' | 'en' | 'ar';
  declare notifEmail: boolean;
  declare notifPush: boolean;
  declare suspended: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;
}

export function initUser(sequelize: Sequelize): void {
  UserModel.init(
    {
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
    },
    {
      sequelize,
      tableName: 'Users',
      paranoid: true,
      timestamps: true,
    }
  );
}
