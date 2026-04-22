import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { getStatsHandler, getEarningsHandler, getTransactionsHandler } from './dashboard.controller';

export const dashboardRouter = Router();

dashboardRouter.get('/stats', authenticate, authorize(['creator']), getStatsHandler);
dashboardRouter.get('/earnings', authenticate, authorize(['creator']), getEarningsHandler);
dashboardRouter.get('/transactions', authenticate, authorize(['creator']), getTransactionsHandler);
