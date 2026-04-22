import { Request, Response, NextFunction } from 'express';
import * as dashboardService from './dashboard.service';
import { getCreatorProfileByUserId } from '../creator/creator.service';

export async function getStatsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getCreatorProfileByUserId(req.user!.userId);
    if (!profile) { const e: any = new Error('Creator profile not found'); e.statusCode = 404; throw e; }
    const stats = await dashboardService.getStats(profile.id);
    res.json(stats);
  } catch (err) { next(err); }
}

export async function getEarningsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getCreatorProfileByUserId(req.user!.userId);
    if (!profile) { const e: any = new Error('Creator profile not found'); e.statusCode = 404; throw e; }
    const chart = await dashboardService.getEarningsChart(profile.id);
    res.json(chart);
  } catch (err) { next(err); }
}

export async function getTransactionsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await getCreatorProfileByUserId(req.user!.userId);
    if (!profile) { const e: any = new Error('Creator profile not found'); e.statusCode = 404; throw e; }
    const transactions = await dashboardService.getRecentTransactions(profile.id);
    res.json(transactions);
  } catch (err) { next(err); }
}
