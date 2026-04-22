import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface PostAttributes {
  id: string;
  creatorId: string;
  title: string;
  body: string;
  mediaS3Keys: string[];
  visibility: 'public' | 'supporters_only' | 'tier';
  requiredTierId?: string;
  status: 'draft' | 'scheduled' | 'published';
  scheduledAt?: Date;
  publishedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

export interface PostCreationAttributes
  extends Optional<PostAttributes, 'id' | 'mediaS3Keys' | 'visibility' | 'status'> {}

export class PostModel extends Model<PostAttributes, PostCreationAttributes> implements PostAttributes {
  declare id: string;
  declare creatorId: string;
  declare title: string;
  declare body: string;
  declare mediaS3Keys: string[];
  declare visibility: 'public' | 'supporters_only' | 'tier';
  declare requiredTierId?: string;
  declare status: 'draft' | 'scheduled' | 'published';
  declare scheduledAt?: Date;
  declare publishedAt?: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;
}

export function initPost(sequelize: Sequelize): void {
  PostModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      creatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'CreatorProfiles', key: 'id' },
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
      },
      status: {
        type: DataTypes.ENUM('draft', 'scheduled', 'published'),
        defaultValue: 'draft',
      },
      scheduledAt: { type: DataTypes.DATE, allowNull: true },
      publishedAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      tableName: 'Posts',
      paranoid: true,
      timestamps: true,
    }
  );
}
