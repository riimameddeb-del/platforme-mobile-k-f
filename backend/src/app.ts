import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errorHandler } from './middleware/errorHandler';
import { healthRouter } from './modules/health/health.routes';
import { authRouter } from './modules/auth/auth.routes';
import { creatorRouter } from './modules/creator/creator.routes';
import { fileRouter } from './modules/files/file.routes';
import { apiRateLimiter } from './middleware/rateLimiter';
import { donationRouter } from './modules/donations/donation.routes';
import { productRouter, orderRouter } from './modules/shop/shop.routes';
import { subscriptionRouter, tierRouter } from './modules/subscriptions/subscription.routes';
import { commissionRouter } from './modules/commissions/commission.routes';
import { postRouter } from './modules/posts/post.routes';
import { dashboardRouter } from './modules/dashboard/dashboard.routes';
import { notificationRouter } from './modules/notifications/notification.routes';
import { withdrawalRouter, kycRouter } from './modules/withdrawals/withdrawal.routes';
import { adminRouter } from './modules/admin/admin.routes';

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN?.split(',').map(o => o.trim()),
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/health', healthRouter);
app.use('/api/v1/auth', apiRateLimiter, authRouter);
app.use('/api/v1/creators', creatorRouter);
app.use('/api/v1/files', fileRouter);
app.use('/api/v1/donations', donationRouter);
app.use('/api/v1/products', productRouter);
app.use('/api/v1/orders', orderRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);
app.use('/api/v1/tiers', tierRouter);
app.use('/api/v1/commissions', commissionRouter);
app.use('/api/v1/posts', postRouter);
app.use('/api/v1/dashboard', dashboardRouter);
app.use('/api/v1/notifications', notificationRouter);
app.use('/api/v1/withdrawals', withdrawalRouter);
app.use('/api/v1/kyc', kycRouter);
app.use('/api/v1/admin', adminRouter);

app.use(errorHandler);

export default app;
