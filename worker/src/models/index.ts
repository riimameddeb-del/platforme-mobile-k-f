import { sequelize } from '../config/database';
import { initUser, UserModel } from './User';
import { initCreatorProfile, CreatorProfileModel } from './CreatorProfile';
import { initSubscriptionTier, SubscriptionTierModel } from './SubscriptionTier';
import { initPost, PostModel } from './Post';
import { initTransaction, TransactionModel } from './Transaction';
import { initDonation, DonationModel } from './Donation';
import { initProduct, ProductModel } from './Product';
import { initOrder, OrderModel } from './Order';
import { initSubscription, SubscriptionModel } from './Subscription';
import { initCommission, CommissionModel } from './Commission';
import { initCommissionMessage, CommissionMessageModel } from './CommissionMessage';
import { initNotification, NotificationModel } from './Notification';
import { initWithdrawal, WithdrawalModel } from './Withdrawal';
import { initFinancingGoal, FinancingGoalModel } from './FinancingGoal';
import { initKYCVerification, KYCVerificationModel } from './KYCVerification';
import { initPushSubscription, PushSubscriptionModel } from './PushSubscription';

export function initModels() {
  initUser(sequelize);
  initCreatorProfile(sequelize);
  initSubscriptionTier(sequelize);
  initPost(sequelize);
  initTransaction(sequelize);
  initDonation(sequelize);
  initProduct(sequelize);
  initOrder(sequelize);
  initSubscription(sequelize);
  initCommission(sequelize);
  initCommissionMessage(sequelize);
  initNotification(sequelize);
  initWithdrawal(sequelize);
  initFinancingGoal(sequelize);
  initKYCVerification(sequelize);
  initPushSubscription(sequelize);

  // Associations
  UserModel.hasOne(CreatorProfileModel, { foreignKey: 'userId', as: 'creatorProfile' });
  CreatorProfileModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'user' });
  CreatorProfileModel.hasMany(SubscriptionTierModel, { foreignKey: 'creatorId', as: 'tiers' });
  SubscriptionTierModel.belongsTo(CreatorProfileModel, { foreignKey: 'creatorId', as: 'creator' });
  SubscriptionTierModel.hasMany(SubscriptionModel, { foreignKey: 'tierId', as: 'subscriptions' });
  SubscriptionModel.belongsTo(SubscriptionTierModel, { foreignKey: 'tierId', as: 'tier' });
  SubscriptionModel.belongsTo(UserModel, { foreignKey: 'supporterId', as: 'supporter' });
  PostModel.belongsTo(CreatorProfileModel, { foreignKey: 'creatorId', as: 'creator' });
  NotificationModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'user' });
  PushSubscriptionModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'user' });
}

export {
  UserModel, CreatorProfileModel, SubscriptionTierModel, PostModel,
  TransactionModel, DonationModel, ProductModel, OrderModel,
  SubscriptionModel, CommissionModel, CommissionMessageModel,
  NotificationModel, WithdrawalModel, FinancingGoalModel,
  KYCVerificationModel, PushSubscriptionModel,
};
