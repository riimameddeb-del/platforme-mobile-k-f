import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import * as controller from './admin.controller';

export const adminRouter = Router();

// All admin routes require authentication + admin role
adminRouter.use(authenticate, authorize(['admin']));

adminRouter.get('/stats', controller.getPlatformStatsHandler);
adminRouter.get('/users', controller.listUsersHandler);
adminRouter.patch('/users/:id/suspend', controller.suspendUserHandler);
adminRouter.patch('/users/:id/reactivate', controller.reactivateUserHandler);
adminRouter.delete('/posts/:id', controller.removePostHandler);
adminRouter.delete('/products/:id', controller.removeProductHandler);
adminRouter.get('/withdrawals/pending', controller.listWithdrawalsHandler);
adminRouter.patch('/withdrawals/:id', controller.processWithdrawalHandler);
adminRouter.get('/export/transactions', controller.exportTransactionsHandler);
