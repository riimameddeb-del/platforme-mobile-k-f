import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface CommissionMessageAttributes {
  id: string;
  commissionId: string;
  senderId: string;
  content: string;
  fileS3Key?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CommissionMessageCreationAttributes
  extends Optional<CommissionMessageAttributes, 'id'> {}

export class CommissionMessageModel
  extends Model<CommissionMessageAttributes, CommissionMessageCreationAttributes>
  implements CommissionMessageAttributes
{
  declare id: string;
  declare commissionId: string;
  declare senderId: string;
  declare content: string;
  declare fileS3Key?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initCommissionMessage(sequelize: Sequelize): void {
  CommissionMessageModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      commissionId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Commissions', key: 'id' },
      },
      senderId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
      },
      content: { type: DataTypes.TEXT, allowNull: false },
      fileS3Key: { type: DataTypes.STRING, allowNull: true },
    },
    {
      sequelize,
      tableName: 'CommissionMessages',
      timestamps: true,
    }
  );
}
