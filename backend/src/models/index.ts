import { sequelize } from '../config/database';
import { UserModel, initUser } from './User';
import { CreatorProfileModel, initCreatorProfile } from './CreatorProfile';
import { SubscriptionTierModel, initSubscriptionTier } from './SubscriptionTier';
import { PostModel, initPost } from './Post';
import { TransactionModel, initTransaction } from './Transaction';
import { DonationModel, initDonation } from './Donation';
import { ProductModel, initProduct } from './Product';
import { OrderModel, initOrder } from './Order';
import { SubscriptionModel, initSubscription } from './Subscription';
import { CommissionModel, initCommission } from './Commission';
import { CommissionMessageModel, initCommissionMessage } from './CommissionMessage';
import { NotificationModel, initNotification } from './Notification';
import { WithdrawalModel, initWithdrawal } from './Withdrawal';
import { FinancingGoalModel, initFinancingGoal } from './FinancingGoal';
import { KYCVerificationModel, initKYCVerification } from './KYCVerification';
import { PushSubscriptionModel, initPushSubscription } from './PushSubscription';

export function initModels(): void {
  // Initialize all models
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

  CreatorProfileModel.hasMany(SubscriptionTierModel, { foreignKey: 'creatorId', as: 'subscriptionTiers' });
  SubscriptionTierModel.belongsTo(CreatorProfileModel, { foreignKey: 'creatorId', as: 'creator' });

  CreatorProfileModel.hasMany(PostModel, { foreignKey: 'creatorId', as: 'posts' });
  PostModel.belongsTo(CreatorProfileModel, { foreignKey: 'creatorId', as: 'creator' });

  SubscriptionTierModel.hasMany(PostModel, { foreignKey: 'requiredTierId', as: 'tieredPosts' });
  PostModel.belongsTo(SubscriptionTierModel, { foreignKey: 'requiredTierId', as: 'requiredTier' });

  UserModel.hasMany(TransactionModel, { foreignKey: 'userId', as: 'transactions' });
  TransactionModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'user' });

  UserModel.hasMany(DonationModel, { foreignKey: 'supporterId', as: 'donations' });
  DonationModel.belongsTo(UserModel, { foreignKey: 'supporterId', as: 'supporter' });

  CreatorProfileModel.hasMany(DonationModel, { foreignKey: 'creatorId', as: 'receivedDonations' });
  DonationModel.belongsTo(CreatorProfileModel, { foreignKey: 'creatorId', as: 'creator' });

  TransactionModel.hasOne(DonationModel, { foreignKey: 'transactionId', as: 'donation' });
  DonationModel.belongsTo(TransactionModel, { foreignKey: 'transactionId', as: 'transaction' });

  CreatorProfileModel.hasMany(ProductModel, { foreignKey: 'creatorId', as: 'products' });
  ProductModel.belongsTo(CreatorProfileModel, { foreignKey: 'creatorId', as: 'creator' });

  UserModel.hasMany(OrderModel, { foreignKey: 'supporterId', as: 'orders' });
  OrderModel.belongsTo(UserModel, { foreignKey: 'supporterId', as: 'supporter' });

  ProductModel.hasMany(OrderModel, { foreignKey: 'productId', as: 'orders' });
  OrderModel.belongsTo(ProductModel, { foreignKey: 'productId', as: 'product' });

  TransactionModel.hasOne(OrderModel, { foreignKey: 'transactionId', as: 'order' });
  OrderModel.belongsTo(TransactionModel, { foreignKey: 'transactionId', as: 'transaction' });

  UserModel.hasMany(SubscriptionModel, { foreignKey: 'supporterId', as: 'subscriptions' });
  SubscriptionModel.belongsTo(UserModel, { foreignKey: 'supporterId', as: 'supporter' });

  SubscriptionTierModel.hasMany(SubscriptionModel, { foreignKey: 'tierId', as: 'subscriptions' });
  SubscriptionModel.belongsTo(SubscriptionTierModel, { foreignKey: 'tierId', as: 'tier' });

  UserModel.hasMany(CommissionModel, { foreignKey: 'supporterId', as: 'requestedCommissions' });
  CommissionModel.belongsTo(UserModel, { foreignKey: 'supporterId', as: 'supporter' });

  CreatorProfileModel.hasMany(CommissionModel, { foreignKey: 'creatorId', as: 'commissions' });
  CommissionModel.belongsTo(CreatorProfileModel, { foreignKey: 'creatorId', as: 'creator' });

  TransactionModel.hasOne(CommissionModel, { foreignKey: 'transactionId', as: 'commission' });
  CommissionModel.belongsTo(TransactionModel, { foreignKey: 'transactionId', as: 'transaction' });

  CommissionModel.hasMany(CommissionMessageModel, { foreignKey: 'commissionId', as: 'messages' });
  CommissionMessageModel.belongsTo(CommissionModel, { foreignKey: 'commissionId', as: 'commission' });

  UserModel.hasMany(CommissionMessageModel, { foreignKey: 'senderId', as: 'sentMessages' });
  CommissionMessageModel.belongsTo(UserModel, { foreignKey: 'senderId', as: 'sender' });

  UserModel.hasMany(NotificationModel, { foreignKey: 'userId', as: 'notifications' });
  NotificationModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'user' });

  UserModel.hasMany(WithdrawalModel, { foreignKey: 'creatorId', as: 'withdrawals' });
  WithdrawalModel.belongsTo(UserModel, { foreignKey: 'creatorId', as: 'creator' });

  TransactionModel.hasOne(WithdrawalModel, { foreignKey: 'transactionId', as: 'withdrawal' });
  WithdrawalModel.belongsTo(TransactionModel, { foreignKey: 'transactionId', as: 'transaction' });

  CreatorProfileModel.hasMany(FinancingGoalModel, { foreignKey: 'creatorId', as: 'financingGoals' });
  FinancingGoalModel.belongsTo(CreatorProfileModel, { foreignKey: 'creatorId', as: 'creator' });

  UserModel.hasOne(KYCVerificationModel, { foreignKey: 'creatorId', as: 'kycVerification' });
  KYCVerificationModel.belongsTo(UserModel, { foreignKey: 'creatorId', as: 'creator' });

  UserModel.hasMany(PushSubscriptionModel, { foreignKey: 'userId', as: 'pushSubscriptions' });
  PushSubscriptionModel.belongsTo(UserModel, { foreignKey: 'userId', as: 'user' });
}

export {
  UserModel,
  CreatorProfileModel,
  SubscriptionTierModel,
  PostModel,
  TransactionModel,
  DonationModel,
  ProductModel,
  OrderModel,
  SubscriptionModel,
  CommissionModel,
  CommissionMessageModel,
  NotificationModel,
  WithdrawalModel,
  FinancingGoalModel,
  KYCVerificationModel,
  PushSubscriptionModel,
};
