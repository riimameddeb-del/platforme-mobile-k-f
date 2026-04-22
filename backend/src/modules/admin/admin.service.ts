import { Op } from 'sequelize';
import { UserModel } from '../../models/User';
import { PostModel } from '../../models/Post';
import { ProductModel } from '../../models/Product';
import { WithdrawalModel } from '../../models/Withdrawal';
import { TransactionModel } from '../../models/Transaction';
import { SubscriptionModel } from '../../models/Subscription';
import { invalidateAllUserTokens } from '../auth/auth.service';
import { approve as approveWithdrawal } from '../withdrawals/withdrawal.service';

export async function listUsers(page = 1, limit = 20, role?: string, status?: string) {
  const offset = (page - 1) * limit;
  const where: any = {};
  if (role) where.role = role;
  if (status === 'suspended') where.suspended = true;
  if (status === 'active') where.suspended = false;

  const { count, rows } = await UserModel.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    attributes: { exclude: ['passwordHash', 'verificationToken'] },
  });

  return { users: rows, total: count, page, limit, pages: Math.ceil(count / limit) };
}

export async function suspendUser(userId: string) {
  await UserModel.update({ suspended: true }, { where: { id: userId } });
  await invalidateAllUserTokens(userId);
}

export async function reactivateUser(userId: string) {
  await UserModel.update({ suspended: false }, { where: { id: userId } });
}

export async function removePost(postId: string) {
  await PostModel.destroy({ where: { id: postId } });
}

export async function removeProduct(productId: string) {
  await ProductModel.destroy({ where: { id: productId } });
}

export async function listPendingWithdrawals(page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const { count, rows } = await WithdrawalModel.findAndCountAll({
    where: { status: 'pending' },
    limit,
    offset,
    order: [['createdAt', 'ASC']],
  });
  return { withdrawals: rows, total: count, page, limit };
}

export async function processWithdrawal(withdrawalId: string, action: 'approve' | 'reject') {
  if (action === 'approve') {
    return approveWithdrawal(withdrawalId);
  }
  await WithdrawalModel.update({ status: 'rejected' }, { where: { id: withdrawalId } });
}

export async function getPlatformStats() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalUsers, activeSubscriptions, pendingWithdrawals, dailyVolume, monthlyVolume] =
    await Promise.all([
      UserModel.count(),
      SubscriptionModel.count({ where: { status: 'active' } }),
      WithdrawalModel.sum('amount', { where: { status: 'pending' } }),
      TransactionModel.sum('amount', { where: { status: 'completed', createdAt: { [Op.gte]: startOfDay } } }),
      TransactionModel.sum('amount', { where: { status: 'completed', createdAt: { [Op.gte]: startOfMonth } } }),
    ]);

  return {
    totalUsers,
    totalRevenue: monthlyVolume || 0,
    activeSubscriptions,
    pendingWithdrawals: pendingWithdrawals || 0,
    dailyTransactionVolume: dailyVolume || 0,
    monthlyTransactionVolume: monthlyVolume || 0,
  };
}

export async function exportTransactionsCsv(startDate: string, endDate: string): Promise<string> {
  const transactions = await TransactionModel.findAll({
    where: {
      createdAt: { [Op.between]: [new Date(startDate), new Date(endDate)] },
    },
    order: [['createdAt', 'ASC']],
  });

  const header = 'id,userId,type,amount,platformFee,currency,status,createdAt\n';
  const rows = transactions.map(t =>
    `${t.id},${t.userId},${t.type},${t.amount},${t.platformFee},${t.currency},${t.status},${t.createdAt.toISOString()}`
  ).join('\n');

  return header + rows;
}
