import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface KYCVerificationAttributes {
  id: string;
  creatorId: string;
  stripeVerificationSessionId: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  verifiedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface KYCVerificationCreationAttributes
  extends Optional<KYCVerificationAttributes, 'id' | 'status'> {}

export class KYCVerificationModel
  extends Model<KYCVerificationAttributes, KYCVerificationCreationAttributes>
  implements KYCVerificationAttributes
{
  declare id: string;
  declare creatorId: string;
  declare stripeVerificationSessionId: string;
  declare status: 'pending' | 'approved' | 'rejected';
  declare rejectionReason?: string;
  declare verifiedAt?: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initKYCVerification(sequelize: Sequelize): void {
  KYCVerificationModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      creatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      stripeVerificationSessionId: { type: DataTypes.STRING, allowNull: false, unique: true },
      status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        defaultValue: 'pending',
      },
      rejectionReason: { type: DataTypes.TEXT, allowNull: true },
      verifiedAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      tableName: 'KYCVerifications',
      timestamps: true,
    }
  );
}
