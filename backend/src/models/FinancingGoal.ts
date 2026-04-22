import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

export interface FinancingGoalAttributes {
  id: string;
  creatorId: string;
  title: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  currency: 'EUR' | 'USD' | 'GBP';
  active: boolean;
  deadline?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FinancingGoalCreationAttributes
  extends Optional<FinancingGoalAttributes, 'id' | 'currentAmount' | 'active'> {}

export class FinancingGoalModel
  extends Model<FinancingGoalAttributes, FinancingGoalCreationAttributes>
  implements FinancingGoalAttributes
{
  declare id: string;
  declare creatorId: string;
  declare title: string;
  declare description?: string;
  declare targetAmount: number;
  declare currentAmount: number;
  declare currency: 'EUR' | 'USD' | 'GBP';
  declare active: boolean;
  declare deadline?: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

export function initFinancingGoal(sequelize: Sequelize): void {
  FinancingGoalModel.init(
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      creatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'CreatorProfiles', key: 'id' },
      },
      title: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      targetAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      currentAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
      currency: { type: DataTypes.ENUM('EUR', 'USD', 'GBP'), allowNull: false },
      active: { type: DataTypes.BOOLEAN, defaultValue: true },
      deadline: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      tableName: 'FinancingGoals',
      timestamps: true,
    }
  );
}
