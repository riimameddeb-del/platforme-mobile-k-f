import { Router } from 'express';
import express from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createWithdrawalSchema } from './withdrawal.schema';
import * as controller from './withdrawal.controller';

export const withdrawalRouter = Router();
export const kycRouter = Router();

withdrawalRouter.post('/', authenticate, authorize(['creator']), validate(createWithdrawalSchema), controller.createWithdrawalHandler);
withdrawalRouter.get('/me', authenticate, authorize(['creator']), controller.listWithdrawalsHandler);
withdrawalRouter.get('/balance', authenticate, authorize(['creator']), controller.getBalanceHandler);

kycRouter.post('/initiate', authenticate, authorize(['creator']), controller.initiateKycHandler);
kycRouter.get('/status', authenticate, authorize(['creator']), controller.kycStatusHandler);
kycRouter.post('/webhook/stripe-identity', express.raw({ type: 'application/json' }), controller.kycWebhookHandler);
