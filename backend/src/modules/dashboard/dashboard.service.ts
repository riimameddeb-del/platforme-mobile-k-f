import { Op } from 'sequelize';
import { redisClient } from '../../config/redis';
import { DonationModel } from '../../models/Donation';
import { SubscriptionModel } from '../../models/Subscription';
import { OrderModel } from '../../models/Order';
import { TransactionModel } from '../../models/Transaction';

const CACHE_TTL = 60; // 60 seconds

export interface DashboardStats {
  todayEarnings: number;
  monthEarnings: number;
  allTimeEarnings: number;
  activeSubscribers: number;
  recentDonations: object[];
}

export async function getStats(creatorProfileId: string): Promise<DashboardStats> {
  const cacheKey = `dashboard:stats:${creatorProfileId}`;
  const cached = await redisClient.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const stats = await computeStats(creatorProfileId);
  await redisClient.setex(cacheKey, CACHE_TTL, JSON.stringify(stats));
  return stats;
}

async function computeStats(creatorProfileId: string): Promise<DashboardStats> {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [todayDonations, monthDonations, allDonations, activeSubscribers, recentDonations] =
    await Promise.all([
      DonationModel.findAll({ where: { creatorId: creatorProfileId, createdAt: { [Op.gte]: startOfDay } } }),
      DonationModel.findAll({ where: { creatorId: creatorProfileId, createdAt: { [Op.gte]: startOfMonth } } }),
      DonationModel.findAll({ where: { creatorId: creatorProfileId } }),
      SubscriptionModel.count({ where: { status: 'active' } }),
      DonationModel.findAll({
        where: { creatorId: creatorProfileId },
        order: [['createdAt', 'DESC']],
        limit: 10,
      }),
    ]);

  const sum = (arr: typeof todayDonations) => arr.reduce((acc, d) => acc + Number(d.amount), 0);

  return {
    todayEarnings: sum(todayDonations),
    monthEarnings: sum(monthDonations),
    allTimeEarnings: sum(allDonations),
    activeSubscribers,
    recentDonations: recentDonations.map(d => d.toJSON()),
  };
}

export async function invalidateCache(creatorProfileId: string): Promise<void> {
  await redisClient.del(`dashboard:stats:${creatorProfileId}`);
}

export async function getEarningsChart(creatorProfileId: string): Promise<object[]> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const donations = await DonationModel.findAll({
    where: { creatorId: creatorProfileId, createdAt: { [Op.gte]: thirtyDaysAgo } },
    order: [['createdAt', 'ASC']],
  });

  // Group by date
  const byDate: Record<string, number> = {};
  for (const d of donations) {
    const date = d.createdAt.toISOString().split('T')[0];
    byDate[date] = (byDate[date] || 0) + Number(d.amount);
  }

  return Object.entries(byDate).map(([date, amount]) => ({ date, amount }));
}

export async function getRecentTransactions(creatorProfileId: string): Promise<object[]> {
  // Get donations for this creator (most recent 20)
  const { UserModel } = require('../../models/User');
  const donations = await DonationModel.findAll({
    where: { creatorId: creatorProfileId },
    order: [['createdAt', 'DESC']],
    limit: 20,
    include: [{ model: UserModel, as: 'supporter', attributes: ['email'] }],
  });

  return donations.map((d: any) => ({
    id: d.id,
    type: 'donation',
    amount: Number(d.amount),
    currency: d.currency,
    supporterName: d.supporter?.email?.split('@')[0] || 'Anonyme',
    createdAt: d.createdAt,
  }));
}
