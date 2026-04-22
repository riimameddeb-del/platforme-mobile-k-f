import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface CreatorProfileAttributes {
  id: string;
  userId: string;
  slug: string;
  displayName: string;
  bio?: string;
  avatarS3Key?: string;
  bannerS3Key?: string;
  socialLinks: Record<string, string>;
  isPrivate: boolean;
  commissionsEnabled: boolean;
  currency: 'EUR' | 'USD' | 'GBP';
  thankYouMessage?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreatorProfileCreationAttributes
  extends Optional<CreatorProfileAttributes, 'id' | 'socialLinks' | 'isPrivate' | 'commissionsEnabled' | 'currency'> {}

export class CreatorProfileModel
  extends Model<CreatorProfileAttributes, CreatorProfileCreationAttributes>
  implements CreatorProfileAttributes
{
  declare id: string;
  declare userId: string;
  declare slug: string;
  declare displayName: string;
  declare bio?: string;
  declare avatarS3Key?: string;
  declare bannerS3Key?: string;
  declare socialLinks: Record<string, string>;
  declare isPrivate: boolean;
  declare commissionsEnabled: boolean;
  declare currency: 'EUR' | 'USD' | 'GBP';
  declare thankYouMessage?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initCreatorProfile(sequelize: Sequelize): void {
  CreatorProfileModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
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
    },
    {
      sequelize,
      tableName: 'CreatorProfiles',
      timestamps: true,
    }
  );
}
